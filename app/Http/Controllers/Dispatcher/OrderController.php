<?php

namespace App\Http\Controllers\Dispatcher;

use App\Http\Controllers\Controller;
use App\Models\Carrier;
use App\Models\Customer;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * Display a listing of orders.
     */
    public function index(Request $request): Response
    {
        $query = Order::query()->with(['carrier', 'customer']);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%")
                    ->orWhere('pickup_city', 'like', "%{$search}%")
                    ->orWhere('delivery_city', 'like', "%{$search}%")
                    ->orWhere('pickup_state', 'like', "%{$search}%")
                    ->orWhere('delivery_state', 'like', "%{$search}%");
            });
        }

        // Filters
        if ($request->filled('status')) {
            $query->where('status', $request->status);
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

        // Allowed sort fields
        $allowedSorts = ['reference', 'customer_name', 'sales_amount', 'created_at', 'status'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortDirection);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $perPage = $request->per_page ?? 10;
        $orders = $query->paginate($perPage);

        // Get carriers for filter
        $carriers = Carrier::select('id', 'name')->get();

        // Get statuses from config or define
        $statuses = [
            'Pending' => 'Pending',
            'Confirmed' => 'Confirmed',
            'In Transit' => 'In Transit',
            'Delivered' => 'Delivered',
            'Cancelled' => 'Cancelled',
        ];

        return Inertia::render('dispatch/orders', [
            'orders' => $orders,
            'filters' => $request->all(),
            'carriers' => $carriers,
            'statuses' => $statuses,
            'totalCount' => Order::count(),
        ]);
    }

    /**
     * Show the form for creating a new order.
     */
    public function create(): Response
    {
        $carriers = Carrier::select('id', 'name')->get();
        $customers = Customer::select('id', 'name', 'email', 'phone')->get();

        return Inertia::render('dispatch/create-order', [
            'carriers' => $carriers,
            'customers' => $customers,
        ]);
    }

    /**
     * Store a newly created order.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'customer_phone' => 'required|string|max:255',
            'pickup_city' => 'required|string|max:255',
            'pickup_state' => 'required|string|max:255',
            'pickup_address' => 'nullable|string',
            'delivery_city' => 'required|string|max:255',
            'delivery_state' => 'required|string|max:255',
            'delivery_address' => 'nullable|string',
            'truck_type' => 'nullable|string|max:255',
            'weight' => 'nullable|string|max:255',
            'distance' => 'nullable|string|max:255',
            'sales_amount' => 'nullable|numeric|min:0',
            'carrier_id' => 'nullable|exists:carriers,id',
            'status' => 'nullable|in:Pending,Confirmed,In Transit,Delivered,Cancelled',
            'dispatch_status' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        // Generate reference
        $validated['reference'] = 'ORD-'.strtoupper(uniqid());
        $validated['status'] = $validated['status'] ?? 'Pending';
        $validated['dispatch_status'] = $validated['dispatch_status'] ?? 'waiting_for_dispatch';

        $order = Order::create($validated);

        return redirect()->route('dispatch.orders.show', $order->id)
            ->with('success', 'Order created successfully!');
    }

    /**
     * Display the specified order.
     */
    public function show(Order $order): Response
    {
        $order->load(['carrier', 'customer']);

        return Inertia::render('dispatch/order-detail', [
            'order' => $order,
        ]);
    }

    /**
     * Show the form for editing the specified order.
     */
    public function edit(Order $order): Response
    {
        $carriers = Carrier::select('id', 'name')->get();
        $customers = Customer::select('id', 'name', 'email', 'phone')->get();

        return Inertia::render('dispatch/edit-order', [
            'order' => $order->load(['carrier', 'customer']),
            'carriers' => $carriers,
            'customers' => $customers,
        ]);
    }

    /**
     * Update the specified order.
     */
    public function update(Request $request, Order $order)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'customer_phone' => 'required|string|max:255',
            'pickup_city' => 'required|string|max:255',
            'pickup_state' => 'required|string|max:255',
            'pickup_address' => 'nullable|string',
            'delivery_city' => 'required|string|max:255',
            'delivery_state' => 'required|string|max:255',
            'delivery_address' => 'nullable|string',
            'truck_type' => 'nullable|string|max:255',
            'weight' => 'nullable|string|max:255',
            'distance' => 'nullable|string|max:255',
            'sales_amount' => 'nullable|numeric|min:0',
            'carrier_id' => 'nullable|exists:carriers,id',
            'status' => 'nullable|in:Pending,Confirmed,In Transit,Delivered,Cancelled',
            'dispatch_status' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $order->update($validated);

        return redirect()->route('dispatch.orders.show', $order->id)
            ->with('success', 'Order updated successfully!');
    }

    /**
     * Remove the specified order.
     */
    public function destroy(Order $order)
    {
        $order->delete();

        return redirect()->route('dispatch.orders')
            ->with('success', 'Order deleted successfully!');
    }

    /**
     * Update order status.
     */
    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:Pending,Confirmed,In Transit,Delivered,Cancelled',
        ]);

        $order->update(['status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully!',
        ]);
    }

    /**
     * Update dispatch status.
     */
    public function updateDispatchStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'dispatch_status' => 'required|string',
        ]);

        $order->update(['dispatch_status' => $validated['dispatch_status']]);

        return response()->json([
            'success' => true,
            'message' => 'Dispatch status updated successfully!',
        ]);
    }

    /**
     * Assign carrier to order.
     */
    public function assignCarrier(Request $request, Order $order)
    {
        $validated = $request->validate([
            'carrier_id' => 'required|exists:carriers,id',
        ]);

        $carrier = Carrier::find($validated['carrier_id']);

        $order->update([
            'carrier_id' => $validated['carrier_id'],
            'carrier_name' => $carrier->name,
            'dispatch_status' => 'carrier_assigned',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Carrier assigned successfully!',
        ]);
    }
}
