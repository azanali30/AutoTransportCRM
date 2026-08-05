<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index(Request $request): Response
    {
        $user = auth()->user();

        $payments = Payment::with(['order', 'customer', 'receivedBy'])
            ->when(! $user->isAdmin() && ! $user->isDispatcher(), function ($query) use ($user) {
                return $query->whereHas('order', function ($q) use ($user) {
                    $q->where('booked_by', $user->id);
                });
            })
            ->when($request->search, function ($q, $s) {
                return $q->where('payment_ref', 'like', "%$s%")
                    ->orWhere('transaction_id', 'like', "%$s%")
                    ->orWhereHas('customer', function ($q2) use ($s) {
                        $q2->where('name', 'like', "%$s%");
                    })
                    ->orWhereHas('order', function ($q3) use ($s) {
                        $q3->where('reference', 'like', "%$s%");
                    });
            })
            ->when($request->payment_method, function ($q, $v) {
                return $q->where('payment_method', $v);
            })
            ->when($request->payment_type, function ($q, $v) {
                return $q->where('payment_type', $v);
            })
            ->when($request->status, function ($q, $v) {
                return $q->where('status', $v);
            })
            ->when($request->payment_date, function ($q, $v) {
                return $q->whereDate('payment_date', $v);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        $orders = Booking::with('customer')
            ->when(! $user->isAdmin(), function ($query) use ($user) {
                return $query->where('booked_by', $user->id);
            })
            ->orderBy('reference', 'desc')
            ->get();

        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->orderBy('name')
            ->get();

        return Inertia::render('sales/payments', [
            'payments' => $payments,
            'filters' => $request->only(['search', 'per_page', 'payment_method', 'payment_type', 'status', 'payment_date']),
            'totalCount' => Payment::when(! $user->isAdmin() && ! $user->isDispatcher(), function ($query) use ($user) {
                return $query->whereHas('order', function ($q) use ($user) {
                    $q->where('booked_by', $user->id);
                });
            })->count(),
            'orders' => $orders,
            'customers' => $customers,
            'flash' => session('success') ? ['success' => session('success')] : null,
        ]);
    }

    public function show(Payment $payment): Response
    {
        $user = auth()->user();
        if (! $user->isAdmin() && ! $user->isDispatcher()) {
            $booking = Booking::find($payment->order_id);
            if ($booking && $booking->booked_by !== $user->id) {
                abort(403, 'You can only view your own payments.');
            }
        }

        return Inertia::render('sales/payment-detail', [
            'payment' => $payment->load(['order', 'customer', 'receivedBy']),
        ]);
    }

    public function create(): Response
    {
        $user = auth()->user();

        if (! $user->isAdmin() && ! $user->isSalesAgent() && ! $user->isUshipAgent()) {
            abort(403, 'Unauthorized.');
        }

        $orders = Booking::with('customer')
            ->when(! $user->isAdmin(), function ($query) use ($user) {
                return $query->where('booked_by', $user->id);
            })
            ->orderBy('reference', 'desc')
            ->get();

        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->orderBy('name')
            ->get();

        return Inertia::render('sales/new-payment', [
            'orders' => $orders,
            'customers' => $customers,
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();

        if (! $user->isAdmin() && ! $user->isSalesAgent() && ! $user->isUshipAgent()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        try {
            $validated = $request->validate([
                'order_id' => 'required|exists:bookings,id',
                'customer_id' => 'required|exists:customers,id',
                'amount' => 'required|numeric|min:0.01',
                'payment_type' => 'required|in:Deposit,Balance,Full Payment,Refund',
                'payment_method' => 'required|in:Zelle,Cash App,Credit Card,ACH,Cash,Check,Wire Transfer,Other',
                'transaction_id' => 'nullable|string|max:100',
                'payment_date' => 'required|date',
                'notes' => 'nullable|string',
                'status' => 'required|in:Pending,Completed,Failed,Refunded',
            ]);

            $booking = Booking::findOrFail($validated['order_id']);
            if (! $user->isAdmin() && $booking->booked_by !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You can only create payments for your own orders.',
                ], 403);
            }

            $customer = Customer::findOrFail($validated['customer_id']);
            if (! $user->isAdmin() && $customer->created_by !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You can only create payments for your own customers.',
                ], 403);
            }

            // Generate payment reference
            $year = date('Y');
            $count = Payment::whereYear('created_at', $year)->count() + 1;
            $reference = 'PAY-'.$year.'-'.str_pad($count, 4, '0', STR_PAD_LEFT);

            $validated['payment_ref'] = $reference;
            $validated['received_by'] = auth()->id();

            $payment = Payment::create($validated);

            $this->sendPaymentNotifications($payment, $booking, $customer);

            return response()->json([
                'success' => true,
                'message' => "Payment {$reference} recorded successfully.",
                'payment' => $payment,
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Payment creation error: '.$e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to create payment: '.$e->getMessage(),
            ], 500);
        }
    }

    public function edit(Payment $payment): Response
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        return Inertia::render('sales/edit-payment', [
            'payment' => $payment,
            'orders' => Booking::with('customer')->orderBy('reference', 'desc')->get(),
            'customers' => Customer::orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Payment $payment)
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        try {
            $validated = $request->validate([
                'order_id' => 'required|exists:bookings,id',
                'customer_id' => 'required|exists:customers,id',
                'amount' => 'required|numeric|min:0.01',
                'payment_type' => 'required|in:Deposit,Balance,Full Payment,Refund',
                'payment_method' => 'required|in:Zelle,Cash App,Credit Card,ACH,Cash,Check,Wire Transfer,Other',
                'transaction_id' => 'nullable|string|max:100',
                'payment_date' => 'required|date',
                'notes' => 'nullable|string',
                'status' => 'required|in:Pending,Completed,Failed,Refunded',
            ]);

            $oldStatus = $payment->status;
            $payment->update($validated);

            if ($oldStatus !== $payment->status) {
                $this->sendPaymentStatusNotification($payment, $oldStatus);
            }

            return response()->json([
                'success' => true,
                'message' => "Payment {$payment->payment_ref} updated successfully.",
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update payment: '.$e->getMessage(),
            ], 500);
        }
    }

    public function destroy(Payment $payment)
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        try {
            $payment->delete();

            return response()->json([
                'success' => true,
                'message' => 'Payment record deleted successfully.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete payment: '.$e->getMessage(),
            ], 500);
        }
    }

    private function sendPaymentNotifications(Payment $payment, Booking $booking, Customer $customer): void
    {
        $createdBy = auth()->user();
        $amount = number_format($payment->amount, 2);

        $this->notificationService->sendToRoles(
            [User::ROLE_ADMIN],
            'New Payment Recorded',
            "Payment of \${$amount} ({$payment->payment_type}) recorded for {$customer->name} by {$createdBy->name}.",
            [
                'type' => 'payment',
                'reference_id' => $payment->id,
                'reference_type' => Payment::class,
                'url' => route('sales.payments.show', $payment->id),
                'amount' => $payment->amount,
                'customer_name' => $customer->name,
                'created_by' => $createdBy->name,
                'payment_method' => $payment->payment_method,
                'status' => $payment->status,
            ]
        );

        if ($booking->booked_by && $booking->booked_by !== $createdBy->id) {
            $this->notificationService->sendToUser(
                $booking->booked_by,
                'Payment Recorded for Your Order',
                "A payment of \${$amount} was recorded for {$customer->name} (Order #{$booking->reference}).",
                [
                    'type' => 'payment',
                    'reference_id' => $payment->id,
                    'reference_type' => Payment::class,
                    'url' => route('sales.payments.show', $payment->id),
                    'amount' => $payment->amount,
                    'booking_reference' => $booking->reference,
                ]
            );
        }

        $this->notificationService->sendToRoles(
            [User::ROLE_DISPATCHER],
            'New Payment Recorded',
            "Payment of \${$amount} recorded for booking #{$booking->reference}.",
            [
                'type' => 'payment',
                'reference_id' => $payment->id,
                'reference_type' => Payment::class,
                'url' => route('sales.payments.show', $payment->id),
                'booking_reference' => $booking->reference,
            ]
        );
    }

    private function sendPaymentStatusNotification(Payment $payment, string $oldStatus): void
    {
        $customerName = $payment->customer->name ?? 'Unknown';
        $amount = number_format($payment->amount, 2);

        $this->notificationService->sendToRoles(
            [User::ROLE_ADMIN],
            'Payment Status Updated',
            "Payment {$payment->payment_ref} for \${$amount} status changed from {$oldStatus} to {$payment->status}.",
            [
                'type' => 'payment_status',
                'reference_id' => $payment->id,
                'reference_type' => Payment::class,
                'url' => route('sales.payments.show', $payment->id),
                'old_status' => $oldStatus,
                'new_status' => $payment->status,
                'customer_name' => $customerName,
                'amount' => $payment->amount,
            ]
        );

        if ($payment->order && $payment->order->booked_by) {
            $this->notificationService->sendToUser(
                $payment->order->booked_by,
                'Payment Status Changed',
                "Payment {$payment->payment_ref} status changed from {$oldStatus} to {$payment->status}.",
                [
                    'type' => 'payment_status',
                    'reference_id' => $payment->id,
                    'reference_type' => Payment::class,
                    'url' => route('sales.payments.show', $payment->id),
                    'old_status' => $oldStatus,
                    'new_status' => $payment->status,
                ]
            );
        }
    }
}
