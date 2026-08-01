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
    /**
     * Dispatcher Dashboard - Main page with stats
     */
    public function index(Request $request): Response
    {
        // ── Order Stats ──────────────────────────────────────────────
        $totalOrders = Booking::count();
        $pendingOrders = Booking::where('request_status', 'Pending')->count();
        $inTransitOrders = Booking::where('request_status', 'In Transit')->count();
        $deliveredOrders = Booking::where('request_status', 'Delivered')->count();
        $cancelledOrders = Booking::where('request_status', 'Cancelled')->count();

        // ── Dispatch Stats ────────────────────────────────────────────
        $waitingForDispatch = Booking::where('dispatch_status', 'waiting_for_dispatch')->count();
        $carrierAssigned = Booking::where('dispatch_status', 'assigned')->count(); // ✅ Fixed from 'carrier_assigned'
        $inTransitDispatch = Booking::where('dispatch_status', 'in_transit')->count();

        // ── Today's Stats ─────────────────────────────────────────────
        $todayPickups = Booking::whereDate('estimated_pickup', Carbon::today())->count();
        $todayDeliveries = Booking::whereDate('estimated_delivery', Carbon::today())->count();
        $todayCompleted = Booking::whereDate('updated_at', Carbon::today())
            ->where('request_status', 'Delivered')
            ->count();

        // ── Driver Stats (if you have drivers table) ────────────────
        $totalDrivers = User::where('role', 'driver')->count();
        $availableDrivers = User::where('role', 'driver')->where('status', 'available')->count();
        $busyDrivers = User::where('role', 'driver')->where('status', 'busy')->count();

        // ── Stats array for frontend ──────────────────────────────────
        $stats = [
            // Order stats
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'inTransitOrders' => $inTransitOrders,
            'deliveredOrders' => $deliveredOrders,
            'cancelledOrders' => $cancelledOrders,

            // Dispatch stats
            'waitingForDispatch' => $waitingForDispatch,
            'carrierAssigned' => $carrierAssigned,
            'inTransit' => $inTransitDispatch,
            'todayPickups' => $todayPickups,
            'todayDeliveries' => $todayDeliveries,

            // Driver stats
            'totalDrivers' => $totalDrivers,
            'availableDrivers' => $availableDrivers,
            'busyDrivers' => $busyDrivers,
        ];

        // ── Recent Orders ──────────────────────────────────────────────
        $recentOrders = Booking::with(['customer', 'pickupAddress', 'deliveryAddress'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => $booking->id,
                    'reference' => $booking->reference,
                    'customer_name' => $booking->customer->name ?? 'Unknown',
                    'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                    'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                    'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                    'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                    'status' => $booking->request_status ?? 'Pending',
                    'dispatch_status' => $booking->dispatch_status ?? 'waiting_for_dispatch',
                    'driver_name' => $booking->driver?->name ?? 'Unassigned',
                    'created_at' => $booking->created_at,
                    'estimated_pickup' => $booking->estimated_pickup,
                    'estimated_delivery' => $booking->estimated_delivery,
                ];
            });

        return Inertia::render('dispatch/dashboard', [
            'stats' => $stats,
            'recentOrders' => $recentOrders,
            'auth' => [
                'user' => auth()->user(),
            ],
        ]);
    }

    /**
     * Dispatch Board - View all orders with filters
     */
    public function board(Request $request): Response
    {
        $orders = Booking::with(['customer', 'pickupAddress', 'deliveryAddress', 'carrier'])
            ->when($request->status, function ($query, $status) {
                return $query->where('request_status', $status);
            })
            ->when($request->dispatch_status, function ($query, $status) {
                return $query->where('dispatch_status', $status);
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
            return [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'customer_name' => $booking->customer->name ?? 'Unknown',
                'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                'pickup_address' => $booking->pickupAddress->address ?? 'N/A',
                'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                'delivery_address' => $booking->deliveryAddress->address ?? 'N/A',
                'status' => $booking->request_status ?? 'Pending',
                'dispatch_status' => $booking->dispatch_status ?? 'waiting_for_dispatch',
                'carrier_name' => $booking->carrier->company_name ?? null,
                'carrier_id' => $booking->carrier_id,
                'driver_name' => $booking->driver?->name ?? 'Unassigned',
                'sales_amount' => $booking->sales_amount,
                'truck_type' => $booking->truck_type,
                'created_at' => $booking->created_at,
                'estimated_pickup' => $booking->estimated_pickup,
                'estimated_delivery' => $booking->estimated_delivery,
                'notes' => $booking->notes,
            ];
        });

        return Inertia::render('dispatch/board', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'per_page', 'status', 'dispatch_status']),
        ]);
    }

    /**
     * Orders List - View all orders
     */
    public function orders(Request $request): Response
    {
        $orders = Booking::with(['customer', 'carrier', 'pickupAddress', 'deliveryAddress'])
            ->when($request->status, function ($query, $status) {
                return $query->where('request_status', $status);
            })
            ->when($request->dispatch_status, function ($query, $status) {
                return $query->where('dispatch_status', $status);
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

        $orders->getCollection()->transform(function ($booking) {
            return [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'customer_name' => $booking->customer->name ?? 'Unknown',
                'customer_phone' => $booking->customer->phone ?? null,
                'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                'status' => $booking->request_status ?? 'Pending',
                'dispatch_status' => $booking->dispatch_status ?? 'waiting_for_dispatch',
                'carrier_name' => $booking->carrier->company_name ?? null,
                'sales_amount' => $booking->sales_amount,
                'truck_type' => $booking->truck_type,
                'created_at' => $booking->created_at,
                'updated_at' => $booking->updated_at,
            ];
        });

        return Inertia::render('dispatch/orders', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'per_page', 'status', 'dispatch_status']),
            'statuses' => Booking::getDispatchStatuses(),
        ]);
    }

    /**
     * Order Detail - View single order
     */
    public function show($id): Response
    {
        $booking = Booking::with([
            'customer',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
            'payments',
            'carrier',
            'driver',
        ])->findOrFail($id);

        return Inertia::render('dispatch/order-detail', [
            'order' => [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'customer_name' => $booking->customer->name ?? 'Unknown',
                'customer_phone' => $booking->customer->phone ?? 'N/A',
                'customer_email' => $booking->customer->email ?? 'N/A',
                'pickup_city' => $booking->pickupAddress->city ?? 'N/A',
                'pickup_state' => $booking->pickupAddress->state ?? 'N/A',
                'pickup_address' => $booking->pickupAddress->address ?? 'N/A',
                'pickup_contact' => $booking->pickupAddress->contact_name ?? 'N/A',
                'pickup_phone' => $booking->pickupAddress->phone_primary ?? 'N/A',
                'delivery_city' => $booking->deliveryAddress->city ?? 'N/A',
                'delivery_state' => $booking->deliveryAddress->state ?? 'N/A',
                'delivery_address' => $booking->deliveryAddress->address ?? 'N/A',
                'delivery_contact' => $booking->deliveryAddress->contact_name ?? 'N/A',
                'delivery_phone' => $booking->deliveryAddress->phone_primary ?? 'N/A',
                'status' => $booking->request_status ?? 'Pending',
                'dispatch_status' => $booking->dispatch_status ?? 'waiting_for_dispatch',
                'sales_amount' => $booking->sales_amount,
                'dispatcher_amount' => $booking->dispatcher_amount,
                'driver_amount' => $booking->driver_amount,
                'payment_mode' => $booking->payment_mode,
                'truck_type' => $booking->truck_type,
                'notes' => $booking->notes,
                'created_at' => $booking->created_at,
                'updated_at' => $booking->updated_at,
                'estimated_pickup' => $booking->estimated_pickup,
                'estimated_delivery' => $booking->estimated_delivery,
                'carrier_name' => $booking->carrier->company_name ?? null,
                'carrier_phone' => $booking->carrier->phone ?? null,
                'driver_name' => $booking->driver->name ?? null,
                'vehicles' => $booking->vehicles,
                'payments' => $booking->payments,
                'is_auction' => $booking->is_auction,
                'auction_details' => $booking->auctionDetails,
            ],
            'auth' => [
                'user' => auth()->user(),
            ],
        ]);
    }
}
