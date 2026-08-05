<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\User;
use App\Services\NotificationService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Display a listing of invoices.
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();

        $invoices = Invoice::with([
            'booking',
            'customer',
            'createdBy',
        ])
            ->when(! $user->isAdmin() && ! $user->isDispatcher(), function ($query) use ($user) {
                return $query->whereHas('booking', function ($q) use ($user) {
                    $q->where('booked_by', $user->id);
                });
            })
            ->when($request->search, function ($query, $search) {
                $query->where('invoice_no', 'like', "%{$search}%")
                    ->orWhereHas('booking', function ($q) use ($search) {
                        $q->where('reference', 'like', "%{$search}%");
                    })
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->payment_method, function ($query, $method) {
                $query->where('payment_method', $method);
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
            ->get(['id', 'name', 'phone', 'email']);

        return Inertia::render('sales/invoices', [
            'invoices' => $invoices,
            'orders' => $orders,
            'customers' => $customers,
            'filters' => $request->only([
                'search',
                'per_page',
                'status',
                'payment_method',
            ]),
            'totalCount' => Invoice::when(! $user->isAdmin() && ! $user->isDispatcher(), function ($query) use ($user) {
                return $query->whereHas('booking', function ($q) use ($user) {
                    $q->where('booked_by', $user->id);
                });
            })->count(),
            'flash' => session('success') ? ['success' => session('success')] : null,
        ]);
    }

    /**
     * Show the form for creating a new invoice.
     */
    public function create(): Response
    {
        $user = auth()->user();

        if (! $user->isAdmin() && ! $user->isSalesAgent()) {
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
            ->get(['id', 'name', 'phone', 'email']);

        return Inertia::render('sales/new-invoice', [
            'orders' => $orders,
            'customers' => $customers,
            'statuses' => Invoice::getStatuses(),
        ]);
    }

    /**
     * Store a newly created invoice in storage.
     */
    public function store(Request $request)
    {
        $user = auth()->user();

        if (! $user->isAdmin() && ! $user->isSalesAgent()) {
            abort(403, 'Unauthorized.');
        }

        try {
            $validated = $request->validate([
                'booking_id' => 'required|exists:bookings,id',
                'customer_id' => 'required|exists:customers,id',
                'amount' => 'required|numeric|min:0',
                'tax' => 'nullable|numeric|min:0',
                'discount' => 'nullable|numeric|min:0',
                'total_amount' => 'required|numeric|min:0',
                'invoice_date' => 'required|date',
                'due_date' => 'nullable|date|after_or_equal:invoice_date',
                'payment_method' => 'required|in:Zelle,Venmo,Stripe,ACH,Cash,Check,Wire Transfer,Other',
                'payment_link' => 'nullable|string|max:500',
                'status' => 'required|in:Draft,Sent,Pending,Partially Paid,Paid,Cancelled',
                'invoice_type' => 'required|in:initial_deposit,spot_reservation,full_payment,partial_payment,balance_payment,deposit_balance',
                'notes' => 'nullable|string',
            ]);

            // Security: Verify the booking belongs to the user
            $booking = Booking::findOrFail($validated['booking_id']);
            if (! $user->isAdmin() && $booking->booked_by !== $user->id) {
                return redirect()->back()
                    ->withErrors(['booking_id' => 'You can only create invoices for your own orders.']);
            }

            // Security: Verify the customer belongs to the user
            $customer = Customer::findOrFail($validated['customer_id']);
            if (! $user->isAdmin() && $customer->created_by !== $user->id) {
                return redirect()->back()
                    ->withErrors(['customer_id' => 'You can only create invoices for your own customers.']);
            }

            // Generate invoice number
            $year = date('Y');
            $count = Invoice::whereYear('created_at', $year)->count() + 1;
            $invoiceNo = 'INV-'.$year.'-'.str_pad($count, 4, '0', STR_PAD_LEFT);

            $validated['invoice_no'] = $invoiceNo;
            $validated['created_by'] = auth()->id();

            $invoice = Invoice::create($validated);

            // Load relationships before sending notifications
            $invoice->load([
                'booking' => function ($q) {
                    $q->with([
                        'customer',
                        'vehicles',
                        'pickupAddress',
                        'deliveryAddress',
                        'bookedBy:id,name',
                        'approvedBy:id,name',
                    ]);
                },
                'customer',
                'createdBy:id,name',
            ]);

            // Send Notifications
            $this->sendInvoiceNotifications($invoice);

            return redirect()->route('sales.invoices')
                ->with('success', "Invoice {$invoiceNo} created successfully.");

        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            \Log::error('Invoice creation error: '.$e->getMessage());

            return back()->withErrors(['error' => 'Failed to create invoice: '.$e->getMessage()])->withInput();
        }
    }

    /**
     * Display the specified invoice.
     */
    public function show(Invoice $invoice): Response
    {
        $user = auth()->user();
        if (! $user->isAdmin() && ! $user->isDispatcher()) {
            $booking = Booking::find($invoice->booking_id);
            if ($booking && $booking->booked_by !== $user->id) {
                abort(403, 'You can only view your own invoices.');
            }
        }

        return Inertia::render('sales/view-invoice', [
            'invoice' => $invoice->load([
                'booking' => function ($q) {
                    $q->with([
                        'customer',
                        'vehicles',
                        'pickupAddress',
                        'deliveryAddress',
                        'bookedBy:id,name',
                        'approvedBy:id,name',
                    ]);
                },
                'customer',
                'createdBy:id,name',
            ]),
        ]);
    }

    /**
     * Show the form for editing the specified invoice.
     */
    /**
     * Show the form for editing the specified invoice.
     */
    /**
     * Show the form for editing the specified invoice.
     */
    public function edit(Invoice $invoice)
    {
        $user = auth()->user();

        // ✅ Allow admin to edit any invoice
        if ($user->isAdmin()) {
            $invoice->load([
                'booking',
                'booking.customer',
                'booking.vehicles',
                'customer',
                'createdBy:id,name',
                'payments',
            ]);

            $customers = Customer::orderBy('name')->get(['id', 'name', 'email', 'phone']);
            $bookings = Booking::with('customer')
                ->where('request_status', '!=', 'Cancelled')
                ->orderBy('created_at', 'desc')
                ->get(['id', 'reference', 'customer_id', 'sales_amount']);

            return Inertia::render('sales/invoices/edit', [
                'invoice' => $invoice,
                'customers' => $customers,
                'bookings' => $bookings,
                'statuses' => Invoice::getStatuses(),
            ]);
        }

        // ✅ Allow sales agents to edit their own invoices
        if ($user->isSalesAgent() && $invoice->created_by === $user->id) {
            $invoice->load([
                'booking',
                'booking.customer',
                'booking.vehicles',
                'customer',
                'createdBy:id,name',
                'payments',
            ]);

            $customers = Customer::where('created_by', $user->id)
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'phone']);

            $bookings = Booking::with('customer')
                ->where('booked_by', $user->id)
                ->where('request_status', '!=', 'Cancelled')
                ->orderBy('created_at', 'desc')
                ->get(['id', 'reference', 'customer_id', 'sales_amount']);

            return Inertia::render('sales/invoices/edit', [
                'invoice' => $invoice,
                'customers' => $customers,
                'bookings' => $bookings,
                'statuses' => Invoice::getStatuses(),
            ]);
        }

        abort(403, 'You do not have permission to edit this invoice.');
    }

    /**
     * Update the specified invoice in storage.
     */
    public function update(Request $request, Invoice $invoice)
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        try {
            $validated = $request->validate([
                'amount' => 'required|numeric|min:0',
                'tax' => 'nullable|numeric|min:0',
                'discount' => 'nullable|numeric|min:0',
                'total_amount' => 'required|numeric|min:0',
                'invoice_date' => 'required|date',
                'due_date' => 'nullable|date|after_or_equal:invoice_date',
                'payment_method' => 'required|in:Zelle,Venmo,Stripe,ACH,Cash,Check,Wire Transfer,Other',
                'payment_link' => 'nullable|string|max:500',
                'status' => 'required|in:Draft,Sent,Pending,Partially Paid,Paid,Cancelled',
                'notes' => 'nullable|string',
            ]);

            $oldStatus = $invoice->status;
            $invoice->update($validated);

            if ($oldStatus !== $invoice->status) {
                $this->sendInvoiceStatusNotification($invoice, $oldStatus);
            }

            return redirect()->route('sales.invoices')
                ->with('success', "Invoice {$invoice->invoice_no} updated successfully.");

        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Failed to update invoice: '.$e->getMessage()])->withInput();
        }
    }

    /**
     * Remove the specified invoice from storage.
     */
    public function destroy(Invoice $invoice)
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        try {
            $invoiceNo = $invoice->invoice_no;
            $invoice->delete();

            return redirect()->route('sales.invoices')
                ->with('success', "Invoice {$invoiceNo} deleted successfully.");

        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Failed to delete invoice: '.$e->getMessage()]);
        }
    }

    /**
     * Update invoice status - ✅ FIXED: Allow Admin and Sales Agent
     */
    public function updateStatus(Request $request, Invoice $invoice)
    {
        // ✅ Allow Admin AND Sales Agent
        if (! auth()->user()->isAdmin() && ! auth()->user()->isSalesAgent()) {
            abort(403, 'Unauthorized. Only admins and sales agents can update invoice status.');
        }

        try {
            $validated = $request->validate([
                'status' => 'required|in:Draft,Sent,Pending,Partially Paid,Paid,Cancelled',
            ]);

            $oldStatus = $invoice->status;
            $invoice->update(['status' => $validated['status']]);

            // Send notification on status change
            if ($oldStatus !== $invoice->status) {
                $this->sendInvoiceStatusNotification($invoice, $oldStatus);
            }

            // ✅ FIX: JSON ki jagah Inertia Redirect return karein
            return redirect()->back()->with('success', "Invoice status updated to {$validated['status']}");

        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors());
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to update status: '.$e->getMessage());
        }
    }

    /**
     * Download Invoice as PDF
     */
    public function downloadPDF(Invoice $invoice)
    {
        try {
            $user = auth()->user();

            if (! $user->isAdmin() && ! $user->isDispatcher()) {
                $booking = Booking::find($invoice->booking_id);
                if ($booking && $booking->booked_by !== $user->id) {
                    abort(403, 'Unauthorized.');
                }
            }

            $invoice->load([
                'booking' => function ($q) {
                    $q->with([
                        'customer',
                        'vehicles',
                        'pickupAddress',
                        'deliveryAddress',
                        'bookedBy:id,name',
                        'approvedBy:id,name',
                    ]);
                },
                'customer',
                'createdBy:id,name',
            ]);

            $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice]);

            return $pdf->download("Invoice-{$invoice->invoice_no}.pdf");

        } catch (\Exception $e) {
            \Log::error('PDF Generation Error: '.$e->getMessage());

            return back()->with('error', 'Failed to generate PDF: '.$e->getMessage());
        }
    }

    /**
     * Preview Invoice PDF (inline viewing)
     */
    public function previewPDF(Invoice $invoice)
    {
        try {
            $user = auth()->user();

            if (! $user->isAdmin() && ! $user->isDispatcher()) {
                $booking = Booking::find($invoice->booking_id);
                if ($booking && $booking->booked_by !== $user->id) {
                    abort(403, 'Unauthorized.');
                }
            }

            $invoice->load([
                'booking' => function ($q) {
                    $q->with([
                        'customer',
                        'vehicles',
                        'pickupAddress',
                        'deliveryAddress',
                        'bookedBy:id,name',
                        'approvedBy:id,name',
                    ]);
                },
                'customer',
                'createdBy:id,name',
            ]);

            $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice]);

            return $pdf->stream("Invoice-{$invoice->invoice_no}.pdf");

        } catch (\Exception $e) {
            \Log::error('PDF Preview Error: '.$e->getMessage());

            return back()->with('error', 'Failed to preview PDF: '.$e->getMessage());
        }
    }

    /**
     * Send Invoice to Customer via Email
     */
    public function sendEmail(Invoice $invoice)
    {
        try {
            $user = auth()->user();

            if (! $user->isAdmin() && ! $user->isDispatcher()) {
                $booking = Booking::find($invoice->booking_id);
                if ($booking && $booking->booked_by !== $user->id) {
                    abort(403, 'Unauthorized.');
                }
            }

            $invoice->load([
                'booking' => function ($q) {
                    $q->with([
                        'customer',
                        'vehicles',
                        'pickupAddress',
                        'deliveryAddress',
                    ]);
                },
                'customer',
                'createdBy:id,name',
            ]);

            if (! $invoice->customer || ! $invoice->customer->email) {
                return response()->json([
                    'success' => false,
                    'message' => 'Customer email is required to send invoice.',
                ], 422);
            }

            $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice]);
            $pdfContent = $pdf->output();

            Mail::send('emails.invoice', ['invoice' => $invoice], function ($message) use ($invoice, $pdfContent) {
                $message->to($invoice->customer->email, $invoice->customer->name)
                    ->subject("Invoice {$invoice->invoice_no}")
                    ->attachData($pdfContent, "Invoice-{$invoice->invoice_no}.pdf", ['mime' => 'application/pdf']);
            });

            if ($invoice->status === 'Draft') {
                $invoice->update(['status' => 'Sent']);
                $this->sendInvoiceStatusNotification($invoice, 'Draft');
            }

            $this->sendInvoiceEmailNotification($invoice);

            return response()->json([
                'success' => true,
                'message' => 'Invoice sent successfully to '.$invoice->customer->email,
            ]);

        } catch (\Exception $e) {
            \Log::error('Invoice email sending error: '.$e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to send invoice: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Send notification when invoice is emailed
     */
    private function sendInvoiceEmailNotification(Invoice $invoice): void
    {
        try {
            if (! $invoice->relationLoaded('customer')) {
                $invoice->load('customer');
            }
            if (! $invoice->relationLoaded('booking')) {
                $invoice->load('booking');
            }

            $customerName = $invoice->customer->name ?? 'Unknown';
            $amount = number_format($invoice->total_amount, 2);
            $showRoute = route('sales.invoices.show', $invoice->id);

            $this->notificationService->sendToRoles(
                [User::ROLE_ADMIN],
                'Invoice Sent to Customer',
                "Invoice #{$invoice->invoice_no} for \${$amount} has been sent to {$customerName}.",
                [
                    'type' => 'invoice_sent',
                    'reference_id' => $invoice->id,
                    'reference_type' => Invoice::class,
                    'url' => $showRoute,
                    'customer_name' => $customerName,
                    'amount' => $amount,
                    'invoice_no' => $invoice->invoice_no,
                ]
            );

            if ($invoice->booking && $invoice->booking->booked_by) {
                $this->notificationService->sendToUser(
                    $invoice->booking->booked_by,
                    'Invoice Sent to Customer',
                    "Invoice #{$invoice->invoice_no} has been sent to {$customerName}.",
                    [
                        'type' => 'invoice_sent',
                        'reference_id' => $invoice->id,
                        'reference_type' => Invoice::class,
                        'url' => $showRoute,
                        'customer_name' => $customerName,
                        'invoice_no' => $invoice->invoice_no,
                    ]
                );
            }
        } catch (\Exception $e) {
            \Log::error('Failed to send invoice email notification: '.$e->getMessage());
        }
    }

    /**
     * Send notifications for new invoice
     */
    private function sendInvoiceNotifications(Invoice $invoice): void
    {
        try {
            if (! $invoice->relationLoaded('booking')) {
                $invoice->load([
                    'booking' => function ($q) {
                        $q->with([
                            'customer',
                            'vehicles',
                            'pickupAddress',
                            'deliveryAddress',
                            'bookedBy:id,name',
                            'approvedBy:id,name',
                        ]);
                    },
                    'customer',
                    'createdBy:id,name',
                ]);
            }

            $booking = $invoice->booking;
            $customerName = $invoice->customer->name ?? 'Unknown';
            $amount = number_format($invoice->total_amount, 2);
            $createdBy = auth()->user();
            $showRoute = route('sales.invoices.show', $invoice->id);
            $bookingRef = $booking?->reference ?? 'N/A';

            $this->notificationService->sendToRoles(
                [User::ROLE_ADMIN],
                'New Invoice Created',
                "Invoice #{$invoice->invoice_no} for \${$amount} created for {$customerName} by {$createdBy?->name}.",
                [
                    'type' => 'invoice',
                    'reference_id' => $invoice->id,
                    'reference_type' => Invoice::class,
                    'url' => $showRoute,
                    'amount' => $amount,
                    'customer_name' => $customerName,
                    'created_by' => $createdBy?->name,
                    'invoice_no' => $invoice->invoice_no,
                ]
            );

            if ($booking && $booking->booked_by) {
                $this->notificationService->sendToUser(
                    $booking->booked_by,
                    'Invoice Created for Your Booking',
                    "Invoice #{$invoice->invoice_no} for \${$amount} created for {$customerName}.",
                    [
                        'type' => 'invoice',
                        'reference_id' => $invoice->id,
                        'reference_type' => Invoice::class,
                        'url' => $showRoute,
                        'amount' => $amount,
                        'booking_reference' => $booking->reference,
                        'customer_name' => $customerName,
                        'invoice_no' => $invoice->invoice_no,
                    ]
                );
            }

            $this->notificationService->sendToRoles(
                [User::ROLE_DISPATCHER],
                'New Invoice Generated',
                "Invoice #{$invoice->invoice_no} for booking #{$bookingRef} has been generated.",
                [
                    'type' => 'invoice',
                    'reference_id' => $invoice->id,
                    'reference_type' => Invoice::class,
                    'url' => $showRoute,
                    'booking_reference' => $bookingRef,
                    'invoice_no' => $invoice->invoice_no,
                ]
            );

            if ($invoice->customer && $invoice->customer->user_id) {
                $this->notificationService->sendToUser(
                    $invoice->customer->user_id,
                    'New Invoice Ready',
                    "Invoice #{$invoice->invoice_no} for \${$amount} is ready for payment.",
                    [
                        'type' => 'customer_invoice',
                        'reference_id' => $invoice->id,
                        'reference_type' => Invoice::class,
                        'url' => $showRoute,
                        'amount' => $amount,
                        'invoice_no' => $invoice->invoice_no,
                        'customer_name' => $customerName,
                    ]
                );
            }

        } catch (\Exception $e) {
            \Log::error('Failed to send invoice notifications: '.$e->getMessage(), [
                'invoice_id' => $invoice->id,
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

    /**
     * Send notification when invoice status changes
     */
    private function sendInvoiceStatusNotification(Invoice $invoice, string $oldStatus): void
    {
        try {
            if (! $invoice->relationLoaded('customer')) {
                $invoice->load('customer');
            }
            if (! $invoice->relationLoaded('booking')) {
                $invoice->load('booking');
            }

            $customerName = $invoice->customer->name ?? 'Unknown';
            $amount = number_format($invoice->total_amount, 2);
            $showRoute = route('sales.invoices.show', $invoice->id);

            $this->notificationService->sendToRoles(
                [User::ROLE_ADMIN],
                'Invoice Status Updated',
                "Invoice #{$invoice->invoice_no} for \${$amount} status changed from {$oldStatus} to {$invoice->status}.",
                [
                    'type' => 'invoice_status',
                    'reference_id' => $invoice->id,
                    'reference_type' => Invoice::class,
                    'url' => $showRoute,
                    'old_status' => $oldStatus,
                    'new_status' => $invoice->status,
                    'customer_name' => $customerName,
                    'amount' => $amount,
                    'invoice_no' => $invoice->invoice_no,
                ]
            );

            if ($invoice->booking && $invoice->booking->booked_by) {
                $this->notificationService->sendToUser(
                    $invoice->booking->booked_by,
                    'Invoice Status Changed',
                    "Invoice #{$invoice->invoice_no} status changed from {$oldStatus} to {$invoice->status}.",
                    [
                        'type' => 'invoice_status',
                        'reference_id' => $invoice->id,
                        'reference_type' => Invoice::class,
                        'url' => $showRoute,
                        'old_status' => $oldStatus,
                        'new_status' => $invoice->status,
                        'invoice_no' => $invoice->invoice_no,
                    ]
                );
            }

            if ($invoice->status === 'Paid') {
                $this->notificationService->sendToRoles(
                    [User::ROLE_ADMIN, User::ROLE_DISPATCHER],
                    'Invoice Paid',
                    "Invoice #{$invoice->invoice_no} for \${$amount} has been marked as PAID.",
                    [
                        'type' => 'invoice_paid',
                        'reference_id' => $invoice->id,
                        'reference_type' => Invoice::class,
                        'url' => $showRoute,
                        'amount' => $amount,
                        'invoice_no' => $invoice->invoice_no,
                    ]
                );
            }
        } catch (\Exception $e) {
            \Log::error('Failed to send invoice status notification: '.$e->getMessage(), [
                'invoice_id' => $invoice->id,
                'old_status' => $oldStatus,
                'new_status' => $invoice->status,
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}
