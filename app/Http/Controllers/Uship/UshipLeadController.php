<?php

namespace App\Http\Controllers\uship;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use App\Models\UshipLead;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UshipLeadController extends Controller
{
    /**
     * Dashboard for UShip Agent.
     */
    public function dashboard(Request $request): Response
    {
        $user = Auth::user();

        // Get today's leads count
        $todayLeads = UshipLead::whereDate('created_at', Carbon::today())->count();

        $stats = [
            'totalLeads' => UshipLead::count(),
            'assignedLeads' => UshipLead::whereNotNull('sales_agent_id')->count(),
            'completedLeads' => UshipLead::where('status', 'Completed')->count(),
            'pendingLeads' => UshipLead::where('status', 'New')->count(),
            'todayLeads' => $todayLeads,
            'activeBookings' => UshipLead::whereIn('status', ['Assigned', 'In Progress'])->count(),
            'revenue' => UshipLead::whereMonth('created_at', Carbon::now()->month)->sum('lowest_offer'),
        ];

        $recentLeads = UshipLead::with(['ushipAgent', 'salesAgent'])
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('uship/dashboard', [
            'stats' => $stats,
            'recentLeads' => $recentLeads,
            'todayLeadsCount' => $todayLeads, // ✅ Pass explicitly
        ]);
    }

    /**
     * Get today's leads count via API.
     */
    public function getTodayLeadsCount(Request $request)
    {
        try {
            $user = Auth::user();

            // Count today's leads for this user
            $count = UshipLead::where('assigned_by', $user->id)
                ->whereDate('created_at', Carbon::today())
                ->count();

            return response()->json([
                'count' => $count,
                'date' => Carbon::today()->toDateString(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'count' => 0,
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display a listing of UShip leads with filters.
     */
    public function index(Request $request): Response
    {
        $leads = UshipLead::with(['ushipAgent', 'salesAgent'])
            ->when($request->search, function ($query, $search) {
                $query->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('vin', 'like', "%{$search}%")
                    ->orWhere('uship_listing_id', 'like', "%{$search}%")
                    ->orWhere('make', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->sales_agent_id, function ($query, $agentId) {
                $query->where('sales_agent_id', $agentId);
            })
            ->when($request->category, function ($query, $category) {
                $query->where('category', $category);
            })
            ->when($request->pickup_state, function ($query, $state) {
                $query->where('pickup_state', $state);
            })
            ->when($request->delivery_state, function ($query, $state) {
                $query->where('delivery_state', $state);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->get(['id', 'name', 'email']);

        $states = UshipLead::distinct()->pluck('pickup_state')->merge(
            UshipLead::distinct()->pluck('delivery_state')
        )->unique()->sort()->values();

        $categories = UshipLead::distinct()->pluck('category')->filter()->sort()->values();

        return Inertia::render('uship/leads', [
            'leads' => $leads,
            'filters' => $request->only(['search', 'per_page', 'status', 'sales_agent_id', 'category', 'pickup_state', 'delivery_state']),
            'totalCount' => UshipLead::count(),
            'salesAgents' => $salesAgents,
            'states' => $states,
            'categories' => $categories,
            'statuses' => ['New', 'Assigned', 'In Progress', 'Completed', 'Cancelled'],
        ]);
    }

    /**
     * Show the form for creating a new UShip lead.
     */
    public function create(): Response
    {
        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->get(['id', 'name', 'email']);

        return Inertia::render('uship/create-lead', [
            'salesAgents' => $salesAgents,
        ]);
    }

    /**
     * Store a newly created UShip lead.
     */
    public function store(Request $request)
    {
        try {
            // Base validation
            $validated = $request->validate([
                'assigned_by' => 'nullable|exists:users,id',
                'sales_agent_id' => 'nullable|exists:users,id',
                'status' => 'required|in:New,Assigned,In Progress,Completed,Cancelled',
                'uship_listing_id' => 'nullable|string|max:255',
                'pickup_city' => 'required|string|max:255',
                'pickup_state' => 'required|string|max:255',
                'delivery_city' => 'required|string|max:255',
                'delivery_state' => 'required|string|max:255',
                'category' => 'required|in:cars,motorcycle,boat,rv',
                'pickup_from' => 'nullable|date',
                'pickup_to' => 'nullable|date|after_or_equal:pickup_from',
                'lowest_offer' => 'nullable|numeric|min:0',
                'service_type' => 'nullable|string|max:255',
                'customer_name' => 'required|string|max:255',
                'customer_phone' => 'required|string|max:255',
                'customer_email' => 'nullable|email|max:255',
                'dealership_name' => 'nullable|string|max:255',
                'dealership_address' => 'nullable|string',
                'dealership_phone' => 'nullable|string|max:255',
                'notes' => 'nullable|string',
                'images' => 'nullable|array|max:5',
                'images.*' => 'nullable|string',
            ]);

            // Category-specific validation
            $categoryRules = $this->getCategoryValidationRules($request->category);
            $categoryValidated = $request->validate($categoryRules);
            $validated = array_merge($validated, $categoryValidated);

            // Set assigned_by to current user if not set
            if (empty($validated['assigned_by'])) {
                $validated['assigned_by'] = auth()->id();
            }

            // If sales_agent_id is set, status should be 'Assigned'
            if (! empty($validated['sales_agent_id']) && $validated['status'] === 'New') {
                $validated['status'] = 'Assigned';
            }

            // Convert checkbox values to boolean
            $validated['vehicle_runs'] = $request->boolean('vehicle_runs');
            $validated['modified'] = $request->boolean('modified');
            $validated['sidecar'] = $request->boolean('sidecar');
            $validated['trike'] = $request->boolean('trike');
            $validated['on_trailer'] = $request->boolean('on_trailer');

            // Handle images - store as JSON
            if ($request->has('images') && ! empty($request->images)) {
                $validated['images'] = json_encode($request->images);
            }

            // Create the lead
            $lead = UshipLead::create($validated);

            // Create notification for sales agent if assigned
            if (! empty($validated['sales_agent_id'])) {
                $this->createAssignmentNotification($lead, $validated['sales_agent_id']);
            }

            return redirect()->route('uship.leads')
                ->with('success', "UShip Lead #{$lead->id} created successfully.");

        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            \Log::error('Error creating UShip lead: '.$e->getMessage());

            return back()->withErrors(['error' => 'Failed to create lead: '.$e->getMessage()])->withInput();
        }
    }

    /**
     * Get category-specific validation rules.
     */
    private function getCategoryValidationRules(string $category): array
    {
        $commonRules = [
            'year' => 'required|digits:4|integer|min:1900|max:'.(date('Y') + 1),
            'make' => 'required|string|max:255',
            'model' => 'required|string|max:255',
            'vin' => 'nullable|string|max:255',
            'stock' => 'nullable|string|max:255',
        ];

        $categorySpecific = match ($category) {
            'cars' => [
                'length' => 'nullable|numeric|min:0',
                'width' => 'nullable|numeric|min:0',
                'height' => 'nullable|numeric|min:0',
                'ground_clearance' => 'nullable|numeric|min:0',
                'wheel_base' => 'nullable|numeric|min:0',
                'curb_weight' => 'nullable|numeric|min:0',
                'vehicle_runs' => 'nullable|boolean',
                'modified' => 'nullable|boolean',
            ],
            'motorcycle' => [
                'vehicle_runs' => 'nullable|boolean',
                'modified' => 'nullable|boolean',
                'sidecar' => 'nullable|boolean',
                'trike' => 'nullable|boolean',
            ],
            'boat' => [
                'length' => 'nullable|numeric|min:0',
                'width' => 'nullable|numeric|min:0',
                'height' => 'nullable|numeric|min:0',
                'on_trailer' => 'nullable|boolean',
            ],
            'rv' => [
                'length' => 'nullable|numeric|min:0',
                'width' => 'nullable|numeric|min:0',
                'height' => 'nullable|numeric|min:0',
                'ground_clearance' => 'nullable|numeric|min:0',
                'vehicle_runs' => 'nullable|boolean',
                'modified' => 'nullable|boolean',
            ],
            default => [],
        };

        return array_merge($commonRules, $categorySpecific);
    }

    /**
     * Display the specified UShip lead.
     */
    public function show(UshipLead $lead): Response
    {
        $lead->load(['ushipAgent', 'salesAgent']);

        // Parse images if they are stored as JSON string
        if ($lead->images && is_string($lead->images)) {
            $lead->images = json_decode($lead->images, true) ?? [];
        }

        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->get(['id', 'name', 'email']);

        return Inertia::render('uship/lead-detail', [
            'lead' => $lead,
            'salesAgents' => $salesAgents,
        ]);
    }

    /**
     * Show the form for editing the specified UShip lead.
     */
    public function edit(UshipLead $lead): Response
    {
        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->get(['id', 'name', 'email']);

        // Parse images if they are stored as JSON string
        if ($lead->images && is_string($lead->images)) {
            $lead->images = json_decode($lead->images, true) ?? [];
        }

        return Inertia::render('uship/edit-lead', [
            'lead' => $lead->load(['ushipAgent', 'salesAgent']),
            'salesAgents' => $salesAgents,
        ]);
    }

    /**
     * Update the specified UShip lead.
     */
    public function update(Request $request, UshipLead $lead)
    {
        try {
            $validated = $request->validate([
                'assigned_by' => 'nullable|exists:users,id',
                'sales_agent_id' => 'nullable|exists:users,id',
                'status' => 'required|in:New,Assigned,In Progress,Completed,Cancelled',
                'uship_listing_id' => 'nullable|string|max:255',
                'pickup_city' => 'required|string|max:255',
                'pickup_state' => 'required|string|max:255',
                'delivery_city' => 'required|string|max:255',
                'delivery_state' => 'required|string|max:255',
                'category' => 'nullable|string|max:255',
                'pickup_from' => 'nullable|date',
                'pickup_to' => 'nullable|date|after_or_equal:pickup_from',
                'lowest_offer' => 'nullable|numeric|min:0',
                'year' => 'required|digits:4|integer|min:1900|max:'.(date('Y') + 1),
                'make' => 'required|string|max:255',
                'model' => 'required|string|max:255',
                'length' => 'nullable|numeric|min:0',
                'width' => 'nullable|numeric|min:0',
                'height' => 'nullable|numeric|min:0',
                'curb_weight' => 'nullable|numeric|min:0',
                'wheel_base' => 'nullable|numeric|min:0',
                'vehicle_runs' => 'boolean',
                'modified' => 'boolean',
                'sidecar' => 'boolean',
                'trike' => 'boolean',
                'on_trailer' => 'boolean',
                'vin' => 'nullable|string|max:255',
                'stock' => 'nullable|string|max:255',
                'service_type' => 'nullable|string|max:255',
                'customer_name' => 'required|string|max:255',
                'customer_phone' => 'required|string|max:255',
                'customer_email' => 'nullable|email|max:255',
                'dealership_name' => 'nullable|string|max:255',
                'dealership_address' => 'nullable|string',
                'dealership_phone' => 'nullable|string|max:255',
                'notes' => 'nullable|string',
                'images' => 'nullable|array|max:5',
                'images.*' => 'nullable|string',
            ]);

            $oldAgentId = $lead->sales_agent_id;
            $newAgentId = $validated['sales_agent_id'] ?? null;

            if (! empty($newAgentId) && $validated['status'] === 'New') {
                $validated['status'] = 'Assigned';
            }

            // Handle images
            if ($request->has('images')) {
                $validated['images'] = json_encode($request->images);
            }

            $lead->update($validated);

            if (! empty($newAgentId) && $newAgentId !== $oldAgentId) {
                $this->createAssignmentNotification($lead, $newAgentId);
            }

            return redirect()->route('uship.leads')
                ->with('success', "UShip Lead #{$lead->id} updated successfully.");

        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            \Log::error('Error updating UShip lead: '.$e->getMessage());

            return back()->withErrors(['error' => 'Failed to update lead: '.$e->getMessage()])->withInput();
        }
    }

    /**
     * Remove the specified UShip lead.
     */
    public function destroy(UshipLead $lead)
    {
        try {
            $leadId = $lead->id;
            $lead->delete();

            return redirect()->route('uship.leads')
                ->with('success', "UShip Lead #{$leadId} deleted successfully.");

        } catch (\Exception $e) {
            \Log::error('Error deleting UShip lead: '.$e->getMessage());

            return back()->withErrors(['error' => 'Failed to delete lead: '.$e->getMessage()]);
        }
    }

    /**
     * Assign a UShip lead to a sales agent.
     */
    public function assign(Request $request, UshipLead $lead)
    {
        try {
            $validated = $request->validate([
                'sales_agent_id' => 'required|exists:users,id',
            ]);

            $lead->update([
                'sales_agent_id' => $validated['sales_agent_id'],
                'status' => 'Assigned',
            ]);

            $this->createAssignmentNotification($lead, $validated['sales_agent_id']);

            return response()->json([
                'success' => true,
                'message' => "UShip Lead #{$lead->id} assigned successfully.",
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to assign lead: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create notification for sales agent when lead is assigned.
     */
    private function createAssignmentNotification(UshipLead $lead, int $salesAgentId): void
    {
        if (class_exists('App\Models\Notification')) {
            $salesAgent = User::find($salesAgentId);

            if ($salesAgent) {
                try {
                    Notification::create([
                        'user_id' => $salesAgentId,
                        'title' => 'New UShip Lead Assigned',
                        'message' => "A new UShip lead #{$lead->id} has been assigned to you by ".auth()->user()->name,
                        'type' => 'uship_lead',
                        'reference_id' => $lead->id,
                        'reference_type' => 'App\Models\UshipLead',
                        'is_read' => false,
                        'url' => route('uship.leads.show', $lead->id),
                    ]);
                } catch (\Exception $e) {
                    \Log::warning('Could not create notification: '.$e->getMessage());
                }
            }
        }
    }

    /**
     * Get stats for the dashboard.
     */
    public function getStats(): array
    {
        return [
            'totalLeads' => UshipLead::count(),
            'assignedLeads' => UshipLead::whereNotNull('sales_agent_id')->count(),
            'completedLeads' => UshipLead::where('status', 'Completed')->count(),
            'pendingLeads' => UshipLead::where('status', 'New')->count(),
        ];
    }
}
