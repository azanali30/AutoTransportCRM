<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index(Request $request): Response
    {
        $user = auth()->user();

        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            // Sales agents only see their own customers
            return $query->where('created_by', $user->id);
        })
            ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        return Inertia::render('sales/leads', [
            'customers' => $customers,
            'filters' => $request->only(['search', 'per_page', 'status']),
            'totalCount' => Customer::count(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('sales/new-customer', [
            'statuses' => Customer::getStatuses(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'phone_secondary' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:customers,email',
            'status' => 'required|in:'.implode(',', Customer::getStatuses()),
        ]);

        // Automatically set created_by to the logged-in user
        $validated['created_by'] = auth()->id();

        $customer = Customer::create($validated);

        // ─── Send Notifications ─────────────────────────────
        $this->sendCustomerNotifications($customer);

        return redirect()->route('sales.customers')
            ->with('success', "Customer {$customer->name} created successfully.");
    }

    public function show(Customer $customer): Response
    {
        Gate::authorize('view', $customer);

        return Inertia::render('sales/customer-detail', [
            'customer' => $customer,
            'statuses' => Customer::getStatuses(),
        ]);
    }

    public function edit(Customer $customer): Response
    {
        Gate::authorize('update', $customer);

        return Inertia::render('sales/edit-customer', [
            'customer' => $customer,
            'statuses' => Customer::getStatuses(),
        ]);
    }

    public function update(Request $request, Customer $customer)
    {
        Gate::authorize('update', $customer);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'phone_secondary' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:customers,email,'.$customer->id,
            'status' => 'required|in:'.implode(',', Customer::getStatuses()),
        ]);

        $customer->update($validated);

        return redirect()->route('sales.customers')
            ->with('success', "Customer {$customer->name} updated successfully.");
    }

    public function destroy(Customer $customer)
    {
        Gate::authorize('delete', $customer);

        $customerName = $customer->name;
        $customer->delete();

        return redirect()->route('sales.customers')
            ->with('success', "Customer {$customerName} deleted successfully.");
    }

    // API endpoint for getting customers for dropdowns (used in booking creation)
    public function getCustomersForDropdown(Request $request)
    {
        $user = auth()->user();

        $customers = Customer::when(! $user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone']);

        return response()->json($customers);
    }

    /**
     * Send notifications for new customer
     */
    private function sendCustomerNotifications(Customer $customer): void
    {
        $createdBy = auth()->user();
        $customerName = $customer->name;

        // 1. Notify Admin
        $this->notificationService->sendToRoles(
            [User::ROLE_ADMIN],
            'New Customer Added',
            "New customer {$customerName} has been added to the system by {$createdBy->name}.",
            [
                'type' => 'customer',
                'reference_id' => $customer->id,
                'reference_type' => Customer::class,
                'url' => route('sales.customers.show', $customer->id),
                'created_by' => $createdBy->name,
                'customer_name' => $customerName,
            ]
        );

        // 2. Notify Dispatcher
        $this->notificationService->sendToRoles(
            [User::ROLE_DISPATCHER],
            'New Customer Added',
            "New customer {$customerName} has been added to the system.",
            [
                'type' => 'customer',
                'reference_id' => $customer->id,
                'reference_type' => Customer::class,
                'url' => route('sales.customers.show', $customer->id),
                'customer_name' => $customerName,
            ]
        );

        // 3. Notify Sales Agents (except the one who created it)
        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->where('id', '!=', $createdBy->id)
            ->get();

        foreach ($salesAgents as $agent) {
            $this->notificationService->sendToUser(
                $agent->id,
                'New Customer Added',
                "{$customerName} has been added as a new customer by {$createdBy->name}.",
                [
                    'type' => 'customer',
                    'reference_id' => $customer->id,
                    'reference_type' => Customer::class,
                    'url' => route('sales.customers.show', $customer->id),
                    'created_by' => $createdBy->name,
                    'customer_name' => $customerName,
                ]
            );
        }

        // 4. If customer has a user account, notify them
        if ($customer->user_id) {
            $this->notificationService->sendToUser(
                $customer->user_id,
                'Welcome to NexRoute Transportation',
                'Your account has been created. Welcome to NexRoute Transportation!',
                [
                    'type' => 'welcome',
                    'reference_id' => $customer->id,
                    'reference_type' => Customer::class,
                    'url' => route('sales.customers.show', $customer->id),
                ]
            );
        }

        // Log notification for debugging
        \Log::info('Customer notification sent', [
            'customer_id' => $customer->id,
            'customer_name' => $customerName,
            'created_by' => $createdBy->name,
        ]);
    }
}
