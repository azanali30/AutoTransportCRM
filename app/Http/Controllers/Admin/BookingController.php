<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Carrier;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    /**
     * Display a listing of all bookings.
     */
    public function index(Request $request): Response
    {
        $query = Booking::with([
            'customer:id,name,phone,email',
            'bookedBy:id,name',
            'approvedBy:id,name',
            'carrier:id,company_name',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
        ]);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($customer) use ($search) {
                        $customer->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
            });
        }

        // Filters
        if ($request->filled('status')) {
            $query->where('request_status', $request->status);
        }

        if ($request->filled('deal_status')) {
            $query->where('deal_status', $request->deal_status);
        }

        if ($request->filled('payment_mode')) {
            $query->where('payment_mode', $request->payment_mode);
        }

        if ($request->filled('is_auction')) {
            $query->where('is_auction', $request->is_auction === 'true');
        }

        // Date range filter
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // Sorting
        $sortField = $request->sort_field ?? 'created_at';
        $sortDirection = $request->sort_direction ?? 'desc';

        $allowedSorts = ['reference', 'sales_amount', 'request_status', 'deal_status', 'created_at'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortDirection);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $perPage = $request->per_page ?? 10;
        $bookings = $query->paginate($perPage)->withQueryString();

        // Stats
        $stats = [
            'total' => Booking::count(),
            'pending' => Booking::where('request_status', 'Pending')->count(),
            'approved' => Booking::where('request_status', 'Approved')->count(),
            'completed' => Booking::where('request_status', 'Completed')->count(),
            'cancelled' => Booking::where('request_status', 'Cancelled')->count(),
            'totalRevenue' => Booking::sum('dispatcher_amount') ?? 0,
            'totalSales' => Booking::sum('sales_amount') ?? 0,
        ];

        // Get filter options
        $statuses = ['Pending', 'Approved', 'Rejected', 'In Transit', 'Delivered', 'Completed', 'Cancelled'];
        $dealStatuses = ['Open', 'Won', 'Lost', 'On Hold'];
        $paymentModes = ['Zelle', 'Cash', 'Credit Card', 'Bank Transfer'];

        return Inertia::render('admin/bookings/index', [
            'bookings' => $bookings,
            'filters' => $request->only([
                'search', 'per_page', 'status', 'deal_status',
                'payment_mode', 'is_auction', 'date_from', 'date_to',
                'sort_field', 'sort_direction',
            ]),
            'stats' => $stats,
            'statuses' => $statuses,
            'dealStatuses' => $dealStatuses,
            'paymentModes' => $paymentModes,
        ]);
    }

    /**
     * Display the specified booking.
     */
    public function show(Booking $booking): Response
    {
        $booking->load([
            'customer',
            'bookedBy:id,name,email',
            'approvedBy:id,name,email',
            'dispatchedBy:id,name,email',
            'driver:id,name,email',
            'carrier:id,company_name,phone,email',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
            'auctionDetails',
            'payments' => function ($query) {
                $query->orderBy('created_at', 'desc');
            },
        ]);

        return Inertia::render('admin/bookings/show', [
            'booking' => $booking,
        ]);
    }

    /**
     * Show the form for editing the specified booking.
     */
    public function edit(Booking $booking): Response
    {
        $booking->load([
            'customer:id,name,phone,email',
            'bookedBy:id,name',
            'approvedBy:id,name',
            'carrier:id,company_name,phone,email',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
            'auctionDetails',
        ]);

        $customers = Customer::select('id', 'name', 'phone', 'email')->orderBy('name')->get();
        $carriers = Carrier::select('id', 'company_name as name', 'phone', 'email')->orderBy('company_name')->get();
        $users = User::select('id', 'name', 'email')->where('role', '!=', 'admin')->orderBy('name')->get();

        $statuses = ['Pending', 'Approved', 'Rejected', 'In Transit', 'Delivered', 'Completed', 'Cancelled'];
        $dealStatuses = ['Open', 'Won', 'Lost', 'On Hold'];
        $paymentModes = ['Zelle', 'Cash', 'Credit Card', 'Bank Transfer'];
        $truckTypes = ['Flatbed', 'Refrigerated', 'Dry Van', 'Step Deck', 'Lowboy', 'Hot Shot', 'Box Truck', 'Open Carrier', 'Enclosed Carrier', 'Other'];

        return Inertia::render('admin/bookings/edit', [
            'booking' => $booking,
            'customers' => $customers,
            'carriers' => $carriers,
            'users' => $users,
            'statuses' => $statuses,
            'dealStatuses' => $dealStatuses,
            'paymentModes' => $paymentModes,
            'truckTypes' => $truckTypes,
        ]);
    }

    /**
     * Update the specified booking.
     */
    public function update(Request $request, Booking $booking)
    {
        $validator = Validator::make($request->all(), [
            'customer_id' => 'nullable|exists:customers,id',
            'payment_mode' => 'nullable|string',
            'truck_type' => 'nullable|string',
            'sales_amount' => 'nullable|numeric|min:0',
            'dispatcher_amount' => 'nullable|numeric|min:0',
            'driver_amount' => 'nullable|numeric|min:0',
            'request_status' => 'nullable|string',
            'deal_status' => 'nullable|string',
            'is_auction' => 'nullable|boolean',
            'notes' => 'nullable|string',
            'carrier_id' => 'nullable|exists:carriers,id',
            'driver_id' => 'nullable|exists:users,id',
            'dispatch_status' => 'nullable|string',
            'estimated_pickup' => 'nullable|date',
            'estimated_delivery' => 'nullable|date',
            'carrier_rate' => 'nullable|numeric|min:0',
            'broker_fee' => 'nullable|numeric|min:0',
            'dispatcher_notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        // If carrier is assigned, update carrier_name
        $carrierName = null;
        if ($request->filled('carrier_id')) {
            $carrier = Carrier::find($request->carrier_id);
            $carrierName = $carrier ? $carrier->company_name : null;
        }

        $booking->update([
            'customer_id' => $request->customer_id,
            'payment_mode' => $request->payment_mode,
            'truck_type' => $request->truck_type,
            'sales_amount' => $request->sales_amount,
            'dispatcher_amount' => $request->dispatcher_amount,
            'driver_amount' => $request->driver_amount,
            'request_status' => $request->request_status,
            'deal_status' => $request->deal_status,
            'is_auction' => $request->is_auction ?? false,
            'notes' => $request->notes,
            'carrier_id' => $request->carrier_id,
            'carrier_name' => $carrierName,
            'driver_id' => $request->driver_id,
            'dispatch_status' => $request->dispatch_status,
            'estimated_pickup' => $request->estimated_pickup,
            'estimated_delivery' => $request->estimated_delivery,
            'carrier_rate' => $request->carrier_rate,
            'broker_fee' => $request->broker_fee,
            'dispatcher_notes' => $request->dispatcher_notes,
        ]);

        return redirect()->route('admin.bookings.show', $booking->id)
            ->with('success', "Booking {$booking->reference} updated successfully.");
    }

    /**
     * Remove the specified booking.
     */
    public function destroy(Booking $booking)
    {
        $reference = $booking->reference;
        $booking->delete();

        return redirect()->route('admin.bookings')
            ->with('success', "Booking {$reference} deleted successfully.");
    }

    /**
     * Bulk delete bookings.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->ids;

        if (empty($ids)) {
            return back()->with('error', 'No bookings selected.');
        }

        Booking::whereIn('id', $ids)->delete();

        return redirect()->route('admin.bookings')
            ->with('success', count($ids).' bookings deleted successfully.');
    }

    /**
     * Update booking status.
     */
    public function updateStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Pending,Approved,Rejected,In Transit,Delivered,Completed,Cancelled',
        ]);

        $booking->update(['request_status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'message' => 'Booking status updated successfully!',
            'new_status' => $validated['status'],
        ]);
    }
}
