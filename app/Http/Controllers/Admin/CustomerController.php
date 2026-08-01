<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Display a listing of customers.
     */
    public function index(Request $request): Response
    {
        $query = Customer::with('createdBy')
            ->when($request->search, function ($query, $search) {
                $query->search($search);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->type, function ($query, $type) {
                $query->where('type', $type);
            })
            ->latest();

        $perPage = $request->per_page ?? 10;
        $customers = $query->paginate($perPage)->withQueryString();

        // ✅ Use correct method names
        $statuses = Customer::getStatusesWithLabels();
        $types = Customer::getTypesWithLabels();

        return Inertia::render('admin/customers/index', [
            'customers' => $customers,
            'filters' => $request->only(['search', 'per_page', 'status', 'type']),
            'statuses' => $statuses,
            'types' => $types,
            'totalCount' => Customer::count(),
        ]);
    }

    /**
     * Show the form for creating a new customer.
     */
    public function create(): Response
    {
        $statuses = Customer::getStatuses();
        $types = Customer::getTypes();

        return Inertia::render('admin/customers/create', [
            'statuses' => $statuses,
            'types' => $types,
        ]);
    }

    /**
     * Store a newly created customer.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'phone_secondary' => 'nullable|string|max:255',
            'company' => 'nullable|string|max:255',
            'type' => 'nullable|string|in:individual,business',
            'status' => 'nullable|string',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'zip' => 'nullable|string|max:20',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        $customer = Customer::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'phone_secondary' => $request->phone_secondary,
            'company' => $request->company,
            'type' => $request->type ?? 'individual',
            'status' => $request->status ?? 'active',
            'address' => $request->address,
            'city' => $request->city,
            'state' => $request->state,
            'zip' => $request->zip,
            'notes' => $request->notes,
            'created_by' => auth()->id(),
        ]);

        return redirect()->route('admin.customers')
            ->with('success', "Customer {$customer->name} created successfully.");
    }

    /**
     * Display the specified customer.
     */
    public function show(Customer $customer): Response
    {
        $customer->load(['createdBy', 'bookings' => function ($query) {
            $query->latest()->limit(10);
        }]);

        return Inertia::render('admin/customers/show', [
            'customer' => $customer,
        ]);
    }

    /**
     * Show the form for editing the specified customer.
     */
    public function edit(Customer $customer): Response
    {
        $statuses = Customer::getStatuses();
        $types = Customer::getTypes();

        return Inertia::render('admin/customers/edit', [
            'customer' => $customer,
            'statuses' => $statuses,
            'types' => $types,
        ]);
    }

    /**
     * Update the specified customer.
     */
    // app/Http/Controllers/Admin/CustomerController.php

    public function update(Request $request, Customer $customer)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'phone_secondary' => 'nullable|string|max:255',
            'company' => 'nullable|string|max:255',
            'type' => 'nullable|string|in:individual,business',
            'status' => 'nullable|string',
            'notes' => 'nullable|string',
            // ✅ Make address fields nullable
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'zip' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        $customer->update([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'phone_secondary' => $request->phone_secondary,
            'company' => $request->company,
            'type' => $request->type ?? 'individual',
            'status' => $request->status ?? 'active',
            'notes' => $request->notes,
        ]);

        return redirect()->route('admin.customers')
            ->with('success', "Customer {$customer->name} updated successfully.");
    }

    /**
     * Remove the specified customer.
     */
    public function destroy(Customer $customer)
    {
        $customerName = $customer->name;
        $customer->delete();

        return redirect()->route('admin.customers')
            ->with('success', "Customer {$customerName} deleted successfully.");
    }

    /**
     * Bulk delete customers.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->ids;

        if (empty($ids)) {
            return back()->with('error', 'No customers selected.');
        }

        Customer::whereIn('id', $ids)->delete();

        return redirect()->route('admin.customers')
            ->with('success', count($ids).' customers deleted successfully.');
    }

    /**
     * Toggle customer status.
     */
    public function toggleStatus(Customer $customer)
    {
        $newStatus = $customer->status === 'active' ? 'inactive' : 'active';
        $customer->update(['status' => $newStatus]);

        return back()->with('success', "Customer status updated to {$newStatus}.");
    }
}
