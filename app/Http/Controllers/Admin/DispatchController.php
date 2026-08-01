<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Carrier;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DispatchController extends Controller
{
    /**
     * Display the dispatch management dashboard.
     */
    public function index(Request $request): Response
    {
        // Get all bookings with dispatch status
        $query = Booking::with([
            'customer:id,name,phone,email',
            'carrier:id,company_name,phone,email',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
            'driver:id,name',
        ]);

        // Filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($customer) use ($search) {
                        $customer->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('carrier', function ($carrier) use ($search) {
                        $carrier->where('company_name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('dispatch_status')) {
            $query->where('dispatch_status', $request->dispatch_status);
        }

        if ($request->filled('request_status')) {
            $query->where('request_status', $request->request_status);
        }

        if ($request->filled('carrier_id')) {
            $query->where('carrier_id', $request->carrier_id);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('dispatch_date', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('dispatch_date', '<=', $request->date_to);
        }

        // Sorting
        $sortField = $request->sort_field ?? 'created_at';
        $sortDirection = $request->sort_direction ?? 'desc';
        $query->orderBy($sortField, $sortDirection);

        $perPage = $request->per_page ?? 10;
        $dispatches = $query->paginate($perPage)->withQueryString();

        // Stats
        $stats = [
            'total' => Booking::count(),
            'pending_dispatch' => Booking::where('dispatch_status', 'pending')->count(),
            'carrier_assigned' => Booking::where('dispatch_status', 'assigned')->count(),
            'in_transit' => Booking::where('dispatch_status', 'in_transit')->count(),
            'delivered' => Booking::where('dispatch_status', 'delivered')->count(),
            'today_dispatch' => Booking::whereDate('dispatch_date', Carbon::today())->count(),
        ];

        // Get carriers for filter
        $carriers = Carrier::where('status', 'active')
            ->select('id', 'company_name')
            ->get();

        // Dispatch statuses
        $dispatchStatuses = [
            'pending' => 'Pending',
            'assigned' => 'Carrier Assigned',
            'in_transit' => 'In Transit',
            'delivered' => 'Delivered',
            'cancelled' => 'Cancelled',
            'completed' => 'Completed',
        ];

        return Inertia::render('admin/dispatch', [
            'dispatches' => $dispatches,
            'filters' => $request->only([
                'search', 'per_page', 'dispatch_status', 'request_status',
                'carrier_id', 'date_from', 'date_to', 'sort_field', 'sort_direction',
            ]),
            'stats' => $stats,
            'carriers' => $carriers,
            'dispatchStatuses' => $dispatchStatuses,
            'requestStatuses' => [
                'Pending' => 'Pending',
                'Approved' => 'Approved',
                'Rejected' => 'Rejected',
                'In Transit' => 'In Transit',
                'Delivered' => 'Delivered',
                'Completed' => 'Completed',
                'Cancelled' => 'Cancelled',
            ],
        ]);
    }

    /**
     * Update dispatch status.
     */
    public function updateStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'dispatch_status' => 'required|string|in:pending,assigned,in_transit,delivered,cancelled,completed',
        ]);

        $booking->update([
            'dispatch_status' => $validated['dispatch_status'],
            'dispatched_by' => auth()->id(),
            'dispatch_date' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dispatch status updated successfully!',
            'new_status' => $validated['dispatch_status'],
        ]);
    }

    /**
     * Assign carrier to booking.
     */
    public function assignCarrier(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'carrier_id' => 'required|exists:carriers,id',
        ]);

        $carrier = Carrier::find($validated['carrier_id']);

        $booking->update([
            'carrier_id' => $validated['carrier_id'],
            'carrier_name' => $carrier->company_name,
            'dispatch_status' => 'assigned',
            'dispatched_by' => auth()->id(),
            'dispatch_date' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Carrier assigned successfully!',
            'carrier' => $carrier,
        ]);
    }

    /**
     * Get dispatch stats for dashboard.
     */
    public function getStats()
    {
        return response()->json([
            'total' => Booking::count(),
            'pending_dispatch' => Booking::where('dispatch_status', 'pending')->count(),
            'carrier_assigned' => Booking::where('dispatch_status', 'assigned')->count(),
            'in_transit' => Booking::where('dispatch_status', 'in_transit')->count(),
            'delivered' => Booking::where('dispatch_status', 'delivered')->count(),
            'today_dispatch' => Booking::whereDate('dispatch_date', Carbon::today())->count(),
        ]);
    }

    /**
     * Get available carriers for dispatch.
     */
    public function getCarriers(Request $request)
    {
        $carriers = Carrier::where('status', 'active')
            ->where('available_capacity', '>', 0)
            ->when($request->state, function ($query, $state) {
                return $query->where('state', $state);
            })
            ->get(['id', 'company_name', 'phone', 'email', 'city', 'state', 'rating']);

        return response()->json($carriers);
    }
}
