<?php

namespace App\Http\Controllers\Dispatcher;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Carrier;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DispatchController extends Controller
{
    public function index(Request $request): Response
    {
        $bookings = Booking::with([
            'customer',
            'carrier',
            'pickupAddress',
            'deliveryAddress',
            'vehicles',
        ])
            ->when($request->status, function ($query, $status) {
                return $query->where('dispatch_status', $status);
            })
            ->when($request->carrier_id, function ($query, $carrierId) {
                return $query->where('carrier_id', $carrierId);
            })
            ->when($request->search, function ($query, $search) {
                return $query->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->orderByRaw("FIELD(dispatch_status, 'waiting_for_dispatch', 'carrier_assigned', 'picked_up', 'in_transit')")
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // Transform data
        $bookings->getCollection()->transform(function ($booking) {
            return [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'customer_name' => $booking->customer->name ?? 'Unknown',
                'pickup' => $booking->pickupAddress ? "{$booking->pickupAddress->city}, {$booking->pickupAddress->state}" : 'N/A',
                'delivery' => $booking->deliveryAddress ? "{$booking->deliveryAddress->city}, {$booking->deliveryAddress->state}" : 'N/A',
                'vehicle' => $booking->vehicles->first() ? "{$booking->vehicles->first()->year} {$booking->vehicles->first()->make} {$booking->vehicles->first()->model}" : 'N/A',
                'truck_type' => $booking->truck_type ?? 'N/A',
                'carrier' => $booking->carrier ? [
                    'id' => $booking->carrier->id,
                    'company_name' => $booking->carrier->company_name,
                    'mc_number' => $booking->carrier->mc_number,
                ] : null,
                'dispatch_status' => $booking->dispatch_status,
                'estimated_pickup' => $booking->estimated_pickup,
                'estimated_delivery' => $booking->estimated_delivery,
                'created_at' => $booking->created_at,
            ];
        });

        $carriers = Carrier::active()->get(['id', 'company_name', 'mc_number']);

        return Inertia::render('dispatch/dispatch-board', [
            'bookings' => $bookings,
            'filters' => $request->only(['search', 'per_page', 'status', 'carrier_id']),
            'carriers' => $carriers,
            'statuses' => Booking::getDispatchStatuses(),
        ]);
    }

    public function assignCarrier(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'carrier_id' => 'required|exists:carriers,id',
            'estimated_pickup' => 'nullable|date|after_or_equal:today',
            'estimated_delivery' => 'nullable|date|after:estimated_pickup',
            'carrier_rate' => 'nullable|numeric|min:0',
            'broker_fee' => 'nullable|numeric|min:0',
            'dispatcher_notes' => 'nullable|string',
        ]);

        $carrier = Carrier::findOrFail($validated['carrier_id']);

        $booking->update([
            'carrier_id' => $validated['carrier_id'],
            'dispatch_status' => Booking::DISPATCH_STATUS_CARRIER_ASSIGNED,
            'dispatch_date' => Carbon::today(),
            'estimated_pickup' => $validated['estimated_pickup'] ?? null,
            'estimated_delivery' => $validated['estimated_delivery'] ?? null,
            'carrier_rate' => $validated['carrier_rate'] ?? null,
            'broker_fee' => $validated['broker_fee'] ?? null,
            'dispatcher_notes' => $validated['dispatcher_notes'] ?? null,
            'dispatched_by' => auth()->id(),
        ]);

        // Reduce carrier capacity
        if ($carrier->available_capacity > 0) {
            $carrier->decrement('available_capacity');
        }

        return redirect()->back()
            ->with('success', "Carrier {$carrier->company_name} assigned to order {$booking->reference}");
    }

    public function updateDispatchStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'dispatch_status' => 'required|in:'.implode(',', array_keys(Booking::getDispatchStatuses())),
        ]);

        $booking->update([
            'dispatch_status' => $validated['dispatch_status'],
        ]);

        // If delivered, update the booking status
        if ($validated['dispatch_status'] === Booking::DISPATCH_STATUS_DELIVERED) {
            $booking->update([
                'request_status' => 'Delivered',
            ]);

            // Increase carrier capacity when delivered
            if ($booking->carrier) {
                $booking->carrier->increment('available_capacity');
            }
        }

        return redirect()->back()
            ->with('success', 'Dispatch status updated successfully.');
    }

    public function getCarriers(Request $request)
    {
        $carriers = Carrier::query()
            ->when($request->status === 'active', function ($query) {
                return $query->active();
            })
            ->when($request->trailer_type, function ($query, $type) {
                return $query->byTrailerType($type);
            })
            ->when($request->state, function ($query, $state) {
                return $query->byState($state);
            })
            ->get(['id', 'company_name', 'mc_number', 'city', 'state', 'rating', 'phone', 'trailer_types', 'available_capacity', 'status']);

        return response()->json($carriers);
    }
}
