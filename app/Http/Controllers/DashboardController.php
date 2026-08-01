<?php

namespace App\Http\Controllers\Dispatcher;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        // ── Order Stats ──────────────────────────────────────────────
        $totalOrders = Booking::count();
        $pendingOrders = Booking::where('request_status', 'Pending')->count();
        $inTransitOrders = Booking::where('request_status', 'In Transit')->count();
        $deliveredOrders = Booking::where('request_status', 'Delivered')->count();
        $cancelledOrders = Booking::where('request_status', 'Cancelled')->count();

        // Today's deliveries
        $todayDeliveries = Booking::whereDate('updated_at', Carbon::today())
            ->where('request_status', 'Delivered')
            ->count();

        // ── Driver Stats ──────────────────────────────────────────────
        // Assuming drivers are users with role 'driver'
        $totalDrivers = User::where('role', 'driver')->count();

        // If you have a status field on users table for drivers
        $availableDrivers = User::where('role', 'driver')
            ->where('status', 'available')
            ->count();

        $busyDrivers = User::where('role', 'driver')
            ->where('status', 'busy')
            ->count();

        // Alternative: If no status field, calculate busy drivers as those with active orders
        if ($totalDrivers > 0 && $busyDrivers == 0 && $availableDrivers == 0) {
            // Get drivers who have orders In Transit
            $busyDriverIds = Booking::where('request_status', 'In Transit')
                ->whereNotNull('driver_id')
                ->distinct()
                ->pluck('driver_id')
                ->toArray();

            $busyDrivers = count($busyDriverIds);
            $availableDrivers = $totalDrivers - $busyDrivers;
        }

        // ── Recent Orders ──────────────────────────────────────────────
        $recentOrders = Booking::with(['customer', 'bookedBy', 'pickupAddress', 'deliveryAddress'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($booking) {
                // Get driver name if assigned
                $driverName = null;
                if ($booking->driver_id) {
                    $driver = User::find($booking->driver_id);
                    $driverName = $driver ? $driver->name : 'Unknown';
                }

                return [
                    'id' => $booking->id,
                    'reference' => $booking->reference,
                    'customer_name' => $booking->customer->name ?? 'Unknown',
                    'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                    'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                    'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                    'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                    'status' => $booking->request_status ?? 'Pending',
                    'driver_name' => $driverName ?? 'Unassigned',
                    'created_at' => $booking->created_at,
                    'scheduled_at' => $booking->scheduled_at ?? null,
                    'sales_amount' => $booking->sales_amount,
                ];
            });

        // ── Stats ──────────────────────────────────────────────────────
        $stats = [
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'inTransitOrders' => $inTransitOrders,
            'deliveredOrders' => $deliveredOrders,
            'cancelledOrders' => $cancelledOrders,
            'todayDeliveries' => $todayDeliveries,
            'totalDrivers' => $totalDrivers,
            'availableDrivers' => $availableDrivers,
            'busyDrivers' => $busyDrivers,
        ];

        return Inertia::render('dispatch/dashboard', [
            'stats' => $stats,
            'recentOrders' => $recentOrders,
            'auth' => [
                'user' => auth()->user(),
            ],
        ]);
    }

    /**
     * Get orders for the dispatch board with filters
     */
    public function board(Request $request): Response
    {
        $orders = Booking::with(['customer', 'pickupAddress', 'deliveryAddress'])
            ->when($request->status, function ($query, $status) {
                return $query->where('request_status', $status);
            })
            ->when($request->search, function ($query, $search) {
                return $query->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // Transform the data
        $orders->getCollection()->transform(function ($booking) {
            $driverName = null;
            if ($booking->driver_id) {
                $driver = User::find($booking->driver_id);
                $driverName = $driver ? $driver->name : 'Unknown';
            }

            return [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'customer_name' => $booking->customer->name ?? 'Unknown',
                'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                'status' => $booking->request_status ?? 'Pending',
                'driver_name' => $driverName ?? 'Unassigned',
                'created_at' => $booking->created_at,
                'sales_amount' => $booking->sales_amount,
            ];
        });

        return Inertia::render('dispatch/board', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'per_page', 'status']),
        ]);
    }

    /**
     * Get drivers list for dispatcher
     */
    public function drivers(Request $request): Response
    {
        $drivers = User::where('role', 'driver')
            ->when($request->search, function ($query, $search) {
                return $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        return Inertia::render('dispatch/drivers', [
            'drivers' => $drivers,
            'filters' => $request->only(['search', 'per_page', 'status']),
        ]);
    }
}
