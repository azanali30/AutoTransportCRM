<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Notification;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index(Request $request): Response
    {
        $user = auth()->user();

        $bookings = Booking::with([
            'customer:id,name',
            'bookedBy:id,name',
            'approvedBy:id,name',
        ])
            ->when(! $user->isAdmin() && ! $user->isDispatcher(), function ($query) use ($user) {
                return $query->where('booked_by', $user->id);
            })
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('reference', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($customer) use ($search) {
                            $customer->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($request->deal_status, function ($query, $value) {
                $query->where('deal_status', $value);
            })
            ->when($request->request_status, function ($query, $value) {
                $query->where('request_status', $value);
            })
            ->when($request->payment_mode, function ($query, $value) {
                $query->where('payment_mode', $value);
            })
            ->when($request->dispatch_status, function ($query, $value) {
                $query->where('dispatch_status', $value);
            })
            ->when($request->order_source, function ($query, $value) {
                $query->where('order_source', $value);
            })
            ->when($request->sort_field, function ($query, $sortField) use ($request) {
                $sortDirection = $request->sort_direction ?? 'desc';
                $allowedSorts = ['reference', 'customer_name', 'sales_amount', 'request_status', 'deal_status', 'dispatch_status', 'created_at', 'order_source'];
                if (in_array($sortField, $allowedSorts)) {
                    if ($sortField === 'customer_name') {
                        $query->join('customers', 'bookings.customer_id', '=', 'customers.id')
                            ->orderBy('customers.name', $sortDirection)
                            ->select('bookings.*');
                    } else {
                        $query->orderBy($sortField, $sortDirection);
                    }
                }
            }, function ($query) {
                $query->latest('created_at');
            })
            ->paginate($request->input('per_page', 10))
            ->withQueryString();

        $lastUpdated = now()->toTimeString();

        return Inertia::render('sales/orders', [
            'bookings' => $bookings,
            'filters' => [
                'search' => $request->search,
                'per_page' => $request->per_page,
                'deal_status' => $request->deal_status,
                'request_status' => $request->request_status,
                'payment_mode' => $request->payment_mode,
                'dispatch_status' => $request->dispatch_status,
                'order_source' => $request->order_source,
                'sort_field' => $request->sort_field,
                'sort_direction' => $request->sort_direction,
            ],
            'totalCount' => Booking::count(),
            'lastUpdated' => $lastUpdated,
        ]);
    }

    public function create(): Response
    {
        $user = auth()->user();

        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'email']);

        return Inertia::render('sales/new-booking', [
            'customers' => $customers,
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();

        $customer = Customer::findOrFail($request->customer_id);

        if (! $user->isAdmin() && $customer->created_by !== $user->id) {
            abort(403, 'You can only create bookings for your own customers.');
        }

        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'payment_mode' => 'required|string',
            'truck_type' => 'required|string',
            'sales_amount' => 'required|numeric|min:0',
            'dispatcher_amount' => 'nullable|numeric|min:0',
            'order_source' => 'nullable|in:uship,cold_outreach',
            'is_auction' => 'boolean',
            'notes' => 'nullable|string',

            'vehicles' => 'required|array|min:1',
            'vehicles.*.brand' => 'required|string',
            'vehicles.*.model' => 'required|string',
            'vehicles.*.make_year' => 'required|digits:4',
            'vehicles.*.vin' => 'nullable|string',
            'vehicles.*.licence_number' => 'nullable|string',
            'vehicles.*.color' => 'nullable|string',
            'vehicles.*.brakes' => 'required|string',
            'vehicles.*.running_condition' => 'required|string',
            'vehicles.*.rolls' => 'required|string',
            'vehicles.*.powered_by' => 'required|string',
            'vehicles.*.additional_info' => 'nullable|string',

            'pickup' => 'required|array',
            'pickup.contact_name' => 'required|string',
            'pickup.email' => 'nullable|email',
            'pickup.phone_primary' => 'required|string',
            'pickup.phone_secondary' => 'nullable|string',
            'pickup.zip_code' => 'nullable|string',
            'pickup.state' => 'nullable|string',
            'pickup.city' => 'nullable|string',
            'pickup.location' => 'nullable|string',
            'pickup.address' => 'nullable|string',
            'pickup.scheduled_at' => 'nullable|date',

            'delivery' => 'required|array',
            'delivery.contact_name' => 'required|string',
            'delivery.email' => 'nullable|email',
            'delivery.phone_primary' => 'required|string',
            'delivery.phone_secondary' => 'nullable|string',
            'delivery.zip_code' => 'nullable|string',
            'delivery.state' => 'nullable|string',
            'delivery.city' => 'nullable|string',
            'delivery.location' => 'nullable|string',
            'delivery.address' => 'nullable|string',
            'delivery.scheduled_at' => 'nullable|date',

            'auction' => 'nullable|array',
            'auction.auction_name' => 'nullable|string',
            'auction.buyer_name' => 'nullable|string',
            'auction.buyer_number' => 'nullable|string',
            'auction.stock_number' => 'nullable|string',
            'auction.gate_pass_number' => 'nullable|string',
            'auction.gate_pin' => 'nullable|string',
            'auction.pickup_slip_number' => 'nullable|string',
            'auction.additional_info' => 'nullable|string',
        ]);

        // Security check: Ensure the customer belongs to the current user (unless admin)
        $customer = Customer::findOrFail($validated['customer_id']);

        if (! $user->isAdmin() && $customer->created_by !== $user->id) {
            abort(403, 'You can only create bookings for your own customers.');
        }

        // Generate reference
        $year = date('Y');
        $count = Booking::whereYear('created_at', $year)->count() + 1;
        $reference = 'NR-'.$year.'-'.str_pad($count, 4, '0', STR_PAD_LEFT);

        // Create booking with order_source
        $booking = Booking::create([
            'customer_id' => $validated['customer_id'],
            'payment_mode' => $validated['payment_mode'],
            'truck_type' => $validated['truck_type'],
            'sales_amount' => $validated['sales_amount'],
            'dispatcher_amount' => $validated['dispatcher_amount'] ?? null,
            'order_source' => $validated['order_source'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_auction' => $validated['is_auction'] ?? false,
            'request_status' => 'Pending',
            'deal_status' => 'Open',
            'dispatch_status' => 'listed',
            'booked_by' => auth()->id(),
            'reference' => $reference,
        ]);

        // Create vehicles
        foreach ($validated['vehicles'] as $vehicle) {
            $booking->vehicles()->create($vehicle);
        }

        // Create addresses
        $booking->addresses()->create(array_merge($validated['pickup'], ['type' => 'pickup']));
        $booking->addresses()->create(array_merge($validated['delivery'], ['type' => 'delivery']));

        // Create auction details
        if (! empty($validated['is_auction']) && ! empty($validated['auction'])) {
            $booking->auctionDetails()->create($validated['auction']);
        }

        // ─── Send Notifications ─────────────────────────────
        $this->sendBookingNotifications($booking);

        return redirect()->route('sales.orders')
            ->with('success', "Booking {$booking->reference} created successfully.");
    }

    /**
     * Display the specified booking.
     */
    public function show(Booking $booking): Response
    {
        $booking->load([
            'customer:id,name,phone,email',
            'bookedBy:id,name,email',
            'approvedBy:id,name,email',
            'vehicles',
            'pickupAddress',
            'deliveryAddress',
            'auctionDetails',
        ]);

        return Inertia::render('sales/booking-details', [
            'booking' => $booking,
        ]);
    }

    /**
     * Show the form for editing the specified booking.
     */
    public function edit(Booking $booking): Response
    {
        if (! auth()->user()->isAdmin() && ! auth()->user()->isSalesAgent()) {
            abort(403, 'Unauthorized.');
        }

        $booking->load([
            'customer:id,name,phone,email',
            'bookedBy:id,name',
            'approvedBy:id,name',
            'vehicles',
            'pickupAddress',
            'deliveryAddress',
            'auctionDetails',
        ]);

        $user = auth()->user();
        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'email']);

        return Inertia::render('sales/edit-booking', [
            'booking' => $booking,
            'customers' => $customers,
        ]);
    }

    /**
     * Update the specified booking in storage.
     */
    public function update(Request $request, Booking $booking)
    {
        if (! auth()->user()->isAdmin() && ! auth()->user()->isSalesAgent()) {
            abort(403, 'Unauthorized.');
        }

        $user = auth()->user();

        $customer = Customer::findOrFail($request->customer_id);
        if (! $user->isAdmin() && $customer->created_by !== $user->id) {
            abort(403, 'You can only update bookings for your own customers.');
        }

        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'payment_mode' => 'required|string',
            'truck_type' => 'required|string',
            'sales_amount' => 'required|numeric|min:0',
            'dispatcher_amount' => 'nullable|numeric|min:0',
            'order_source' => 'nullable|in:uship,cold_outreach',
            'notes' => 'nullable|string',
            'is_auction' => 'boolean',
            'request_status' => 'required|in:Pending,Approved,Rejected,Completed',
            'deal_status' => 'required|in:Open,Won,Lost,On Hold',
            'dispatch_status' => 'nullable|in:listed,dispatched,picked_up,delivered,cancelled',

            'vehicles' => 'required|array|min:1',
            'vehicles.*.brand' => 'required|string',
            'vehicles.*.model' => 'required|string',
            'vehicles.*.make_year' => 'required|digits:4',
            'vehicles.*.vin' => 'nullable|string',
            'vehicles.*.licence_number' => 'nullable|string',
            'vehicles.*.color' => 'nullable|string',
            'vehicles.*.brakes' => 'required|string',
            'vehicles.*.running_condition' => 'required|string',
            'vehicles.*.rolls' => 'required|string',
            'vehicles.*.powered_by' => 'required|string',
            'vehicles.*.additional_info' => 'nullable|string',

            'pickup.contact_name' => 'required|string',
            'pickup.email' => 'nullable|email',
            'pickup.phone_primary' => 'required|string',
            'pickup.phone_secondary' => 'nullable|string',
            'pickup.zip_code' => 'nullable|string',
            'pickup.state' => 'nullable|string',
            'pickup.city' => 'nullable|string',
            'pickup.location' => 'nullable|string',
            'pickup.address' => 'nullable|string',
            'pickup.scheduled_at' => 'nullable|date',

            'delivery.contact_name' => 'required|string',
            'delivery.email' => 'nullable|email',
            'delivery.phone_primary' => 'required|string',
            'delivery.phone_secondary' => 'nullable|string',
            'delivery.zip_code' => 'nullable|string',
            'delivery.state' => 'nullable|string',
            'delivery.city' => 'nullable|string',
            'delivery.location' => 'nullable|string',
            'delivery.address' => 'nullable|string',
            'delivery.scheduled_at' => 'nullable|date',

            'auction.auction_name' => 'nullable|string',
            'auction.buyer_name' => 'nullable|string',
            'auction.buyer_number' => 'nullable|string',
            'auction.stock_number' => 'nullable|string',
            'auction.gate_pass_number' => 'nullable|string',
            'auction.gate_pin' => 'nullable|string',
            'auction.pickup_slip_number' => 'nullable|string',
            'auction.additional_info' => 'nullable|string',
        ]);

        // If status is Approved, set approved_by
        if ($validated['request_status'] === 'Approved' && ! $booking->approved_by) {
            $booking->approved_by = auth()->id();
        }

        // Update dispatch_status if provided
        if (isset($validated['dispatch_status'])) {
            $booking->dispatch_status = $validated['dispatch_status'];
        }

        $booking->update([
            'customer_id' => $validated['customer_id'],
            'payment_mode' => $validated['payment_mode'],
            'truck_type' => $validated['truck_type'],
            'sales_amount' => $validated['sales_amount'],
            'dispatcher_amount' => $validated['dispatcher_amount'] ?? null,
            'order_source' => $validated['order_source'] ?? null,
            'request_status' => $validated['request_status'],
            'deal_status' => $validated['deal_status'],
            'is_auction' => $validated['is_auction'] ?? false,
            'notes' => $validated['notes'] ?? null,
            'approved_by' => $booking->approved_by,
        ]);

        $booking->vehicles()->delete();
        foreach ($validated['vehicles'] as $vehicle) {
            $booking->vehicles()->create($vehicle);
        }

        $pickupAddress = $booking->addresses()->where('type', 'pickup')->first();
        if ($pickupAddress) {
            $pickupAddress->update($validated['pickup']);
        } else {
            $booking->addresses()->create(array_merge($validated['pickup'], ['type' => 'pickup']));
        }

        $deliveryAddress = $booking->addresses()->where('type', 'delivery')->first();
        if ($deliveryAddress) {
            $deliveryAddress->update($validated['delivery']);
        } else {
            $booking->addresses()->create(array_merge($validated['delivery'], ['type' => 'delivery']));
        }

        if ($validated['is_auction'] ?? false) {
            $auctionDetails = $booking->auctionDetails;
            if ($auctionDetails) {
                $auctionDetails->update($validated['auction']);
            } else {
                $booking->auctionDetails()->create($validated['auction']);
            }
        } else {
            if ($booking->auctionDetails) {
                $booking->auctionDetails()->delete();
            }
        }

        return redirect()->route('sales.orders')
            ->with('success', "Booking {$booking->reference} updated successfully.");
    }

    /**
     * Update only the dispatch status
     */
    public function updateDispatchStatus(Request $request, Booking $booking)
    {
        if (! auth()->user()->isAdmin() && ! auth()->user()->isDispatcher()) {
            abort(403, 'Unauthorized. Only admins and dispatchers can update dispatch status.');
        }

        $validated = $request->validate([
            'dispatch_status' => 'required|string',
        ]);

        $status = strtolower($validated['dispatch_status']);

        $mapping = [
            'pending' => 'listed',
            'assigned' => 'dispatched',
            'in_transit' => 'dispatched',
            'in transit' => 'dispatched',
            'completed' => 'delivered',
            'picked up' => 'picked_up',
            'pickedup' => 'picked_up',
            'picked_up' => 'picked_up',
            'dispatched' => 'dispatched',
            'listed' => 'listed',
            'delivered' => 'delivered',
            'cancelled' => 'cancelled',
        ];

        $normalizedStatus = $mapping[$status] ?? $status;

        if (! in_array($normalizedStatus, ['listed', 'dispatched', 'picked_up', 'delivered', 'cancelled'])) {
            return response()->json([
                'error' => 'Invalid dispatch status. Must be one of: listed, dispatched, picked_up, delivered, cancelled',
            ], 422);
        }

        $oldStatus = $booking->dispatch_status;
        $booking->dispatch_status = $normalizedStatus;
        $booking->save();

        if ($normalizedStatus === 'dispatched') {
            $this->sendDispatchNotification($booking, $oldStatus);
        }

        return response()->json([
            'message' => 'Dispatch status updated successfully.',
            'booking' => $booking->fresh(['customer:id,name']),
        ]);
    }

    /**
     * Send notification when booking is dispatched
     */
    private function sendDispatchNotification(Booking $booking, string $oldStatus): void
    {
        $dispatcher = auth()->user();
        $customerName = $booking->customer->name ?? 'Unknown';

        if ($booking->booked_by) {
            $this->notificationService->sendToUser(
                $booking->booked_by,
                'Booking Dispatched',
                "Booking #{$booking->reference} has been dispatched by {$dispatcher->name}.",
                [
                    'type' => 'dispatch',
                    'reference_id' => $booking->id,
                    'reference_type' => Booking::class,
                    'url' => route('sales.orders.show', $booking->id),
                    'dispatched_by' => $dispatcher->name,
                ]
            );
        }

        $this->notificationService->sendToRoles(
            [User::ROLE_ADMIN],
            'Booking Dispatched',
            "Booking #{$booking->reference} has been dispatched by {$dispatcher->name} for {$customerName}.",
            [
                'type' => 'dispatch',
                'reference_id' => $booking->id,
                'reference_type' => Booking::class,
                'url' => route('sales.orders.show', $booking->id),
                'dispatched_by' => $dispatcher->name,
            ]
        );
    }

    /**
     * Remove the specified booking from storage.
     */
    public function destroy(Booking $booking)
    {
        if (! auth()->user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        $booking->delete();

        return redirect()->route('sales.orders')
            ->with('success', "Booking {$booking->reference} deleted successfully.");
    }

    /**
     * Send notifications for new booking
     */
    private function sendBookingNotifications(Booking $booking): void
    {
        $createdBy = auth()->user();
        $customerName = $booking->customer->name ?? 'Unknown';

        $this->notificationService->sendToRoles(
            [User::ROLE_ADMIN],
            'New Booking Created',
            "Booking #{$booking->reference} has been created by {$createdBy->name} for {$customerName}.",
            [
                'type' => 'booking',
                'reference_id' => $booking->id,
                'reference_type' => Booking::class,
                'url' => route('sales.orders.show', $booking->id),
                'created_by' => $createdBy->name,
            ]
        );

        $this->notificationService->sendToRoles(
            [User::ROLE_DISPATCHER],
            'New Booking Ready for Dispatch',
            "Booking #{$booking->reference} is ready for dispatch. Customer: {$customerName}.",
            [
                'type' => 'dispatch',
                'reference_id' => $booking->id,
                'reference_type' => Booking::class,
                'url' => route('dispatch.board'),
                'created_by' => $createdBy->name,
            ]
        );

        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->where('id', '!=', $createdBy->id)
            ->get();

        foreach ($salesAgents as $agent) {
            $this->notificationService->sendToUser(
                $agent->id,
                'New Booking Created',
                "Booking #{$booking->reference} has been created by {$createdBy->name} for {$customerName}.",
                [
                    'type' => 'booking',
                    'reference_id' => $booking->id,
                    'reference_type' => Booking::class,
                    'url' => route('sales.orders.show', $booking->id),
                    'created_by' => $createdBy->name,
                ]
            );
        }
    }
}
