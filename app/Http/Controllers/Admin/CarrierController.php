<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Carrier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class CarrierController extends Controller
{
    /**
     * Display a listing of carriers.
     */
    public function index(Request $request): Response
    {
        // ✅ Define $carriers query
        $carriers = Carrier::with('createdBy')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('company_name', 'like', "%{$search}%")
                        ->orWhere('mc_number', 'like', "%{$search}%")
                        ->orWhere('dot_number', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%");
                });
            })
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->when($request->state, function ($query, $state) {
                return $query->where('state', $state);
            })
            ->when($request->trailer_type, function ($query, $type) {
                return $query->whereJsonContains('trailer_types', $type);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // Get filter options
        $states = Carrier::distinct()->pluck('state')->filter()->sort()->values();
        $trailerTypes = ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'];
        $statuses = ['active', 'inactive', 'suspended'];

        // Stats
        $stats = [
            'total' => Carrier::count(),
            'active' => Carrier::where('status', 'active')->count(),
            'inactive' => Carrier::where('status', 'inactive')->count(),
            'suspended' => Carrier::where('status', 'suspended')->count(),
            'available' => Carrier::where('status', 'active')
                ->where('available_capacity', '>', 0)
                ->count(),
        ];

        return Inertia::render('admin/carriers/index', [
            'carriers' => $carriers,
            'filters' => $request->only(['search', 'per_page', 'status', 'state', 'trailer_type']),
            'stats' => $stats,
            'states' => $states,
            'trailerTypes' => $trailerTypes,
            'statuses' => $statuses,
            'totalCount' => Carrier::count(),
        ]);
    }

    /**
     * Show the form for creating a new carrier.
     */
    public function create(): Response
    {
        $states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];
        $trailerTypes = ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'];
        $statuses = ['active', 'inactive', 'suspended'];

        return Inertia::render('admin/carriers/create', [
            'states' => $states,
            'trailerTypes' => $trailerTypes,
            'statuses' => $statuses,
        ]);
    }

    /**
     * Store a newly created carrier.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:255',
            'mc_number' => 'required|string|max:50|unique:carriers',
            'dot_number' => 'nullable|string|max:50|unique:carriers',
            'contact_person' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'address' => 'nullable|string',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:2',
            'zip' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:100',
            'trailer_types' => 'required|array|min:1',
            'trailer_types.*' => 'string|in:open,enclosed,tow_away,flatbed,refrigerated,dry_van',
            'insurance_expiry' => 'nullable|date',
            'operating_states' => 'nullable|array',
            'operating_states.*' => 'string|max:100',
            'current_location' => 'nullable|string|max:255',
            'current_route' => 'nullable|string|max:255',
            'available_capacity' => 'nullable|integer|min:0',
            'rating' => 'nullable|numeric|min:0|max:5',
            'status' => 'nullable|in:active,inactive,suspended',
            'internal_notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        $carrier = Carrier::create([
            'company_name' => $request->company_name,
            'mc_number' => $request->mc_number,
            'dot_number' => $request->dot_number,
            'contact_person' => $request->contact_person,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'city' => $request->city,
            'state' => strtoupper($request->state),
            'zip' => $request->zip,
            'country' => $request->country ?? 'USA',
            'trailer_types' => $request->trailer_types,
            'insurance_expiry' => $request->insurance_expiry,
            'operating_states' => $request->operating_states ?? [],
            'current_location' => $request->current_location,
            'current_route' => $request->current_route,
            'available_capacity' => $request->available_capacity ?? 0,
            'rating' => $request->rating ?? 0,
            'status' => $request->status ?? 'active',
            'internal_notes' => $request->internal_notes,
            'created_by' => auth()->id(),
        ]);

        return redirect()->route('admin.carriers')
            ->with('success', "Carrier {$carrier->company_name} created successfully.");
    }

    /**
     * Display the specified carrier.
     */
    public function show(Carrier $carrier): Response
    {
        $carrier->load('createdBy');

        return Inertia::render('admin/carriers/show', [
            'carrier' => $carrier,
        ]);
    }

    /**
     * Show the form for editing the specified carrier.
     */
    public function edit(Carrier $carrier): Response
    {
        $states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];
        $trailerTypes = ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'];
        $statuses = ['active', 'inactive', 'suspended'];

        return Inertia::render('admin/carriers/edit', [
            'carrier' => $carrier,
            'states' => $states,
            'trailerTypes' => $trailerTypes,
            'statuses' => $statuses,
        ]);
    }

    /**
     * Update the specified carrier.
     */
    public function update(Request $request, Carrier $carrier)
    {
        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:255',
            'mc_number' => 'required|string|max:50|unique:carriers,mc_number,'.$carrier->id,
            'dot_number' => 'nullable|string|max:50|unique:carriers,dot_number,'.$carrier->id,
            'contact_person' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'address' => 'nullable|string',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:2',
            'zip' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:100',
            'trailer_types' => 'required|array|min:1',
            'trailer_types.*' => 'string|in:open,enclosed,tow_away,flatbed,refrigerated,dry_van',
            'insurance_expiry' => 'nullable|date',
            'operating_states' => 'nullable|array',
            'operating_states.*' => 'string|max:100',
            'current_location' => 'nullable|string|max:255',
            'current_route' => 'nullable|string|max:255',
            'available_capacity' => 'nullable|integer|min:0',
            'rating' => 'nullable|numeric|min:0|max:5',
            'status' => 'nullable|in:active,inactive,suspended',
            'internal_notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        $carrier->update([
            'company_name' => $request->company_name,
            'mc_number' => $request->mc_number,
            'dot_number' => $request->dot_number,
            'contact_person' => $request->contact_person,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'city' => $request->city,
            'state' => strtoupper($request->state),
            'zip' => $request->zip,
            'country' => $request->country ?? 'USA',
            'trailer_types' => $request->trailer_types,
            'insurance_expiry' => $request->insurance_expiry,
            'operating_states' => $request->operating_states ?? [],
            'current_location' => $request->current_location,
            'current_route' => $request->current_route,
            'available_capacity' => $request->available_capacity ?? 0,
            'rating' => $request->rating ?? 0,
            'status' => $request->status ?? 'active',
            'internal_notes' => $request->internal_notes,
        ]);

        return redirect()->route('admin.carriers')
            ->with('success', "Carrier {$carrier->company_name} updated successfully.");
    }

    /**
     * Remove the specified carrier.
     */
    public function destroy(Carrier $carrier)
    {
        $carrierName = $carrier->company_name;
        $carrier->delete();

        return redirect()->route('admin.carriers')
            ->with('success', "Carrier {$carrierName} deleted successfully.");
    }

    /**
     * Bulk delete carriers.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->ids;

        if (empty($ids)) {
            return back()->with('error', 'No carriers selected.');
        }

        Carrier::whereIn('id', $ids)->delete();

        return redirect()->route('admin.carriers')
            ->with('success', count($ids).' carriers deleted successfully.');
    }

    /**
     * Toggle carrier status.
     */
    public function toggleStatus(Carrier $carrier)
    {
        $newStatus = $carrier->status === 'active' ? 'inactive' : 'active';
        $carrier->update(['status' => $newStatus]);

        return back()->with('success', "Carrier status updated to {$newStatus}.");
    }
}
