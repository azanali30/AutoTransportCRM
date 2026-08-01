<?php

namespace App\Http\Controllers\Dispatcher;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Carrier;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    /**
     * Display a listing of bookings for dispatcher.
     */
    public function index(Request $request): Response
    {
        $query = Booking::with([
            'customer:id,name,phone,email',      // ✅ Load customer
            'carrier:id,company_name,phone,email',
            'pickupAddress',                     // ✅ Load pickup address
            'deliveryAddress',                   // ✅ Load delivery address
            'vehicles',
        ]);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($customer) use ($search) {
                        $customer->where('name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    })
                    ->orWhereHas('pickupAddress', function ($addr) use ($search) {
                        $addr->where('city', 'like', "%{$search}%")
                            ->orWhere('state', 'like', "%{$search}%");
                    })
                    ->orWhereHas('deliveryAddress', function ($addr) use ($search) {
                        $addr->where('city', 'like', "%{$search}%")
                            ->orWhere('state', 'like', "%{$search}%");
                    });
            });
        }

        // Filters
        if ($request->filled('request_status')) {
            $query->where('request_status', $request->request_status);
        }

        if ($request->filled('dispatch_status')) {
            $query->where('dispatch_status', $request->dispatch_status);
        }

        if ($request->filled('carrier_id')) {
            $query->where('carrier_id', $request->carrier_id);
        }

        // Sorting
        $sortField = $request->sort_field ?? 'created_at';
        $sortDirection = $request->sort_direction ?? 'desc';

        // Handle sorting on customer_name
        if ($sortField === 'customer_name') {
            $query->join('customers', 'bookings.customer_id', '=', 'customers.id')
                ->orderBy('customers.name', $sortDirection)
                ->select('bookings.*');
        } else {
            $query->orderBy($sortField, $sortDirection);
        }

        $perPage = $request->per_page ?? 10;
        $bookings = $query->paginate($perPage);

        // Get carriers for filter
        $carriers = Carrier::select('id', 'company_name as name')->get();

        return Inertia::render('dispatch/bookings', [
            'bookings' => $bookings,
            'filters' => $request->all(),
            'carriers' => $carriers,
            'totalCount' => Booking::count(),
        ]);
    }

    /**
     * Display the specified booking with ALL related data.
     */
    public function show(Booking $booking): Response
    {
        // ✅ Load ALL relationships - EXACTLY like Sales controller
        $booking->load([
            'customer:id,name,phone,email',
            'bookedBy:id,name,email',
            'approvedBy:id,name,email',
            'dispatchedBy:id,name,email',
            'driver:id,name,email',
            'carrier:id,company_name,phone,email',
            'vehicles',                    // booking_vehicles
            'pickupAddress',               // booking_addresses (type = 'pickup')
            'deliveryAddress',             // booking_addresses (type = 'delivery')
            'auctionDetails',              // booking_auction_details
            'payments' => function ($query) {
                $query->where('status', 'Completed')->orderBy('created_at', 'desc');
            },
        ]);

        // Debug - Log what's loaded
        Log::info('Dispatcher Booking Detail - Data loaded:', [
            'booking_id' => $booking->id,
            'reference' => $booking->reference,
            'customer' => $booking->customer ? $booking->customer->name : 'Not loaded',
            'pickup_address' => $booking->pickupAddress ? 'Loaded' : 'Not loaded',
            'delivery_address' => $booking->deliveryAddress ? 'Loaded' : 'Not loaded',
            'vehicles_count' => $booking->vehicles ? $booking->vehicles->count() : 0,
            'auction_details' => $booking->auctionDetails ? 'Loaded' : 'Not loaded',
            'carrier' => $booking->carrier ? $booking->carrier->company_name : 'Not loaded',
            'payments_count' => $booking->payments ? $booking->payments->count() : 0,
        ]);

        return Inertia::render('dispatch/booking-detail', [
            'booking' => $booking,
        ]);
    }

    /**
     * Show the form for editing the specified booking.
     */
    // app/Http/Controllers/Admin/BookingController.php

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
        $drivers = User::select('id', 'name', 'email')->orderBy('name')->get();

        $statuses = ['Pending', 'Approved', 'Rejected', 'In Transit', 'Delivered', 'Completed', 'Cancelled'];
        $dealStatuses = ['Open', 'Won', 'Lost', 'On Hold'];
        $paymentModes = ['Zelle', 'Cash', 'Credit Card', 'Bank Transfer'];
        $truckTypes = ['Flatbed', 'Refrigerated', 'Dry Van', 'Step Deck', 'Lowboy', 'Hot Shot', 'Box Truck', 'Open Carrier', 'Enclosed Carrier', 'Other'];

        return Inertia::render('dispatch/edit-booking', [
            'booking' => $booking,
            'customers' => $customers,
            'carriers' => $carriers,
            'drivers' => $drivers,
            'statuses' => $statuses,
            'dealStatuses' => $dealStatuses,
            'paymentModes' => $paymentModes,
            'truckTypes' => $truckTypes,
            'auth' => ['user' => auth()->user()],
        ]);
    }

    /**
     * Update the specified booking.
     */
    public function update(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'payment_mode' => 'nullable|string|max:255',
            'truck_type' => 'nullable|string|max:255',
            'sales_amount' => 'nullable|numeric|min:0',
            'dispatcher_amount' => 'nullable|numeric|min:0',
            'driver_amount' => 'nullable|numeric|min:0',
            'request_status' => 'nullable|string|max:255',
            'deal_status' => 'nullable|string|max:255',
            'is_auction' => 'nullable|boolean',
            'notes' => 'nullable|string',
            'carrier_id' => 'nullable|exists:carriers,id',
            'driver_id' => 'nullable|exists:users,id',
            'dispatch_status' => 'nullable|string|max:255',
            'dispatch_date' => 'nullable|date',
            'estimated_pickup' => 'nullable|date',
            'estimated_delivery' => 'nullable|date',
            'carrier_rate' => 'nullable|numeric|min:0',
            'broker_fee' => 'nullable|numeric|min:0',
            'dispatcher_notes' => 'nullable|string',

            // Vehicles
            'vehicles' => 'nullable|array',
            'vehicles.*.id' => 'nullable|exists:booking_vehicles,id',
            'vehicles.*.brand' => 'required_with:vehicles|string',
            'vehicles.*.model' => 'required_with:vehicles|string',
            'vehicles.*.make_year' => 'required_with:vehicles|digits:4',
            'vehicles.*.vin' => 'nullable|string',
            'vehicles.*.licence_number' => 'nullable|string',
            'vehicles.*.color' => 'nullable|string',
            'vehicles.*.brakes' => 'required_with:vehicles|string',
            'vehicles.*.running_condition' => 'required_with:vehicles|string',
            'vehicles.*.rolls' => 'nullable|string',
            'vehicles.*.powered_by' => 'required_with:vehicles|string',
            'vehicles.*.additional_info' => 'nullable|string',

            // Pickup Address
            'pickup.id' => 'nullable|exists:booking_addresses,id',
            'pickup.contact_name' => 'nullable|string',
            'pickup.email' => 'nullable|email',
            'pickup.phone_primary' => 'nullable|string',
            'pickup.phone_secondary' => 'nullable|string',
            'pickup.zip_code' => 'nullable|string',
            'pickup.state' => 'nullable|string',
            'pickup.city' => 'nullable|string',
            'pickup.location' => 'nullable|string',
            'pickup.address' => 'nullable|string',
            'pickup.scheduled_at' => 'nullable|date',

            // Delivery Address
            'delivery.id' => 'nullable|exists:booking_addresses,id',
            'delivery.contact_name' => 'nullable|string',
            'delivery.email' => 'nullable|email',
            'delivery.phone_primary' => 'nullable|string',
            'delivery.phone_secondary' => 'nullable|string',
            'delivery.zip_code' => 'nullable|string',
            'delivery.state' => 'nullable|string',
            'delivery.city' => 'nullable|string',
            'delivery.location' => 'nullable|string',
            'delivery.address' => 'nullable|string',
            'delivery.scheduled_at' => 'nullable|date',

            // Auction Details
            'auction.id' => 'nullable|exists:booking_auction_details,id',
            'auction.auction_name' => 'nullable|string',
            'auction.buyer_name' => 'nullable|string',
            'auction.buyer_number' => 'nullable|string',
            'auction.stock_number' => 'nullable|string',
            'auction.gate_pass_number' => 'nullable|string',
            'auction.gate_pin' => 'nullable|string',
            'auction.pickup_slip_number' => 'nullable|string',
            'auction.additional_info' => 'nullable|string',
        ]);

        // Update main booking
        $booking->update([
            'customer_id' => $validated['customer_id'] ?? $booking->customer_id,
            'payment_mode' => $validated['payment_mode'] ?? $booking->payment_mode,
            'truck_type' => $validated['truck_type'] ?? $booking->truck_type,
            'sales_amount' => $validated['sales_amount'] ?? $booking->sales_amount,
            'dispatcher_amount' => $validated['dispatcher_amount'] ?? $booking->dispatcher_amount,
            'driver_amount' => $validated['driver_amount'] ?? $booking->driver_amount,
            'request_status' => $validated['request_status'] ?? $booking->request_status,
            'deal_status' => $validated['deal_status'] ?? $booking->deal_status,
            'is_auction' => $validated['is_auction'] ?? $booking->is_auction,
            'notes' => $validated['notes'] ?? $booking->notes,
            'carrier_id' => $validated['carrier_id'] ?? $booking->carrier_id,
            'driver_id' => $validated['driver_id'] ?? $booking->driver_id,
            'dispatch_status' => $validated['dispatch_status'] ?? $booking->dispatch_status,
            'dispatch_date' => $validated['dispatch_date'] ?? $booking->dispatch_date,
            'estimated_pickup' => $validated['estimated_pickup'] ?? $booking->estimated_pickup,
            'estimated_delivery' => $validated['estimated_delivery'] ?? $booking->estimated_delivery,
            'carrier_rate' => $validated['carrier_rate'] ?? $booking->carrier_rate,
            'broker_fee' => $validated['broker_fee'] ?? $booking->broker_fee,
            'dispatcher_notes' => $validated['dispatcher_notes'] ?? $booking->dispatcher_notes,
        ]);

        // If carrier is assigned, update carrier_name
        if (! empty($validated['carrier_id'])) {
            $carrier = Carrier::find($validated['carrier_id']);
            if ($carrier) {
                $booking->update(['carrier_name' => $carrier->company_name]);
            }
        }

        // Update vehicles - delete existing and create new ones
        if (isset($validated['vehicles']) && is_array($validated['vehicles'])) {
            $booking->vehicles()->delete();
            foreach ($validated['vehicles'] as $vehicleData) {
                $booking->vehicles()->create($vehicleData);
            }
        }

        // Update or create pickup address
        if (isset($validated['pickup'])) {
            $pickupData = $validated['pickup'];
            $pickupData['type'] = 'pickup';

            $pickupAddress = $booking->addresses()->where('type', 'pickup')->first();
            if ($pickupAddress) {
                $pickupAddress->update($pickupData);
            } else {
                $booking->addresses()->create($pickupData);
            }
        }

        // Update or create delivery address
        if (isset($validated['delivery'])) {
            $deliveryData = $validated['delivery'];
            $deliveryData['type'] = 'delivery';

            $deliveryAddress = $booking->addresses()->where('type', 'delivery')->first();
            if ($deliveryAddress) {
                $deliveryAddress->update($deliveryData);
            } else {
                $booking->addresses()->create($deliveryData);
            }
        }

        // Update or create auction details
        if ($booking->is_auction && isset($validated['auction'])) {
            $auctionDetails = $booking->auctionDetails;
            if ($auctionDetails) {
                $auctionDetails->update($validated['auction']);
            } else {
                $booking->auctionDetails()->create($validated['auction']);
            }
        } elseif (! $booking->is_auction && $booking->auctionDetails) {
            $booking->auctionDetails()->delete();
        }

        return redirect()->route('dispatch.bookings.show', $booking->id)
            ->with('success', 'Booking updated successfully!');
    }

    /**
     * Update booking status.
     */
    public function updateStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'status' => 'required|string',
        ]);

        $booking->update(['request_status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'message' => 'Booking status updated successfully!',
            'new_status' => $validated['status'],
        ]);
    }

    /**
     * Update dispatch status.
     */
    public function updateDispatchStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'dispatch_status' => 'required|string',
        ]);

        $booking->update(['dispatch_status' => $validated['dispatch_status']]);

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
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Carrier assigned successfully!',
            'carrier' => $carrier,
        ]);
    }

    /**
     * Assign driver to booking.
     */
    public function assignDriver(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'driver_id' => 'required|exists:users,id',
        ]);

        $booking->update([
            'driver_id' => $validated['driver_id'],
            'dispatch_status' => 'assigned',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Driver assigned successfully!',
        ]);
    }
}
