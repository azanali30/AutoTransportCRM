<?php

namespace App\Http\Controllers\Dispatcher;

use App\Http\Controllers\Controller;
use App\Models\Carrier;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Log;

class CarrierController extends Controller
{
    public function index(Request $request): Response
    {
        $carriers = Carrier::with('createdBy')
            ->search($request->search)
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->when($request->state, function ($query, $state) {
                return $query->where('state', $state);
            })
            ->when($request->trailer_type, function ($query, $type) {
                return $query->byTrailerType($type);
            })
            ->when($request->availability, function ($query, $availability) {
                if ($availability === 'available') {
                    return $query->available();
                }
                return $query;
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // ✅ ALL US States (50 states)
        $states = [
            'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
            'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
            'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
            'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
            'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
        ];

        $trailerTypes = ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'];
        $statuses = ['active', 'inactive', 'suspended'];

        return Inertia::render('dispatch/carriers', [
            'carriers' => $carriers,
            'filters' => $request->only(['search', 'per_page', 'status', 'state', 'trailer_type', 'availability']),
            'totalCount' => Carrier::count(),
            'states' => $states,
            'trailerTypes' => $trailerTypes,
            'statuses' => $statuses,
        ]);
    }

    public function create(): Response
    {
        $states = [
            'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
            'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
            'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
            'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
            'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
        ];
        $trailerTypes = ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'];
        $statuses = ['active', 'inactive', 'suspended'];

        return Inertia::render('dispatch/carriers/create', [
            'states' => $states,
            'trailerTypes' => $trailerTypes,
            'statuses' => $statuses,
        ]);
    }

    /**
     * ✅ Store a newly created carrier
     */
    public function store(Request $request)
    {
        // ✅ Log incoming request for debugging
        Log::info('Carrier Store Request:', $request->all());

        try {
            $validated = $request->validate([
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

            Log::info('Validated Data:', $validated);

            $carrier = Carrier::create([
                'company_name' => $validated['company_name'],
                'mc_number' => $validated['mc_number'],
                'dot_number' => $validated['dot_number'] ?? null,
                'contact_person' => $validated['contact_person'],
                'phone' => $validated['phone'],
                'email' => $validated['email'],
                'address' => $validated['address'] ?? null,
                'city' => $validated['city'],
                'state' => $validated['state'],
                'zip' => $validated['zip'] ?? null,
                'country' => $validated['country'] ?? 'USA',
                'trailer_types' => $validated['trailer_types'],
                'insurance_expiry' => $validated['insurance_expiry'] ?? null,
                'operating_states' => $validated['operating_states'] ?? [],
                'current_location' => $validated['current_location'] ?? null,
                'current_route' => $validated['current_route'] ?? null,
                'available_capacity' => $validated['available_capacity'] ?? 0,
                'rating' => $validated['rating'] ?? 0,
                'status' => $validated['status'] ?? 'active',
                'internal_notes' => $validated['internal_notes'] ?? null,
                'created_by' => auth()->id(),
            ]);

            Log::info('Carrier Created Successfully:', ['id' => $carrier->id]);

            return redirect()->route('dispatch.carriers')
                ->with('success', "Carrier {$carrier->company_name} created successfully.");

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation Error:', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
            
        } catch (\Exception $e) {
            Log::error('Carrier Creation Error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return back()->withErrors(['error' => 'Failed to create carrier: ' . $e->getMessage()])->withInput();
        }
    }

    public function show(Carrier $carrier): Response
    {
        return Inertia::render('dispatch/carrier-detail', [
            'carrier' => $carrier->load('createdBy'),
            'trailerTypes' => ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'],
            'statuses' => ['active', 'inactive', 'suspended'],
        ]);
    }

    public function edit(Carrier $carrier): Response
    {
        return Inertia::render('dispatch/carrier-edit', [
            'carrier' => $carrier,
            'trailerTypes' => ['open', 'enclosed', 'tow_away', 'flatbed', 'refrigerated', 'dry_van'],
            'statuses' => ['active', 'inactive', 'suspended'],
        ]);
    }

    public function update(Request $request, Carrier $carrier)
    {
        try {
            $validated = $request->validate([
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

            $carrier->update([
                'company_name' => $validated['company_name'],
                'mc_number' => $validated['mc_number'],
                'dot_number' => $validated['dot_number'] ?? null,
                'contact_person' => $validated['contact_person'],
                'phone' => $validated['phone'],
                'email' => $validated['email'],
                'address' => $validated['address'] ?? null,
                'city' => $validated['city'],
                'state' => $validated['state'],
                'zip' => $validated['zip'] ?? null,
                'country' => $validated['country'] ?? 'USA',
                'trailer_types' => $validated['trailer_types'],
                'insurance_expiry' => $validated['insurance_expiry'] ?? null,
                'operating_states' => $validated['operating_states'] ?? [],
                'current_location' => $validated['current_location'] ?? null,
                'current_route' => $validated['current_route'] ?? null,
                'available_capacity' => $validated['available_capacity'] ?? 0,
                'rating' => $validated['rating'] ?? 0,
                'status' => $validated['status'] ?? 'active',
                'internal_notes' => $validated['internal_notes'] ?? null,
            ]);

            return redirect()->route('dispatch.carriers')
                ->with('success', "Carrier {$carrier->company_name} updated successfully.");

        } catch (\Exception $e) {
            Log::error('Carrier Update Error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return back()->withErrors(['error' => 'Failed to update carrier: ' . $e->getMessage()])->withInput();
        }
    }

    public function destroy(Carrier $carrier)
    {
        try {
            $carrierName = $carrier->company_name;
            $carrier->delete();

            return redirect()->route('dispatch.carriers')
                ->with('success', "Carrier {$carrierName} deleted successfully.");

        } catch (\Exception $e) {
            Log::error('Carrier Delete Error:', [
                'message' => $e->getMessage()
            ]);
            
            return back()->withErrors(['error' => 'Failed to delete carrier: ' . $e->getMessage()]);
        }
    }

    /**
     * Get available carriers for assignment
     */
    public function available(Request $request)
    {
        $carriers = Carrier::available()
            ->when($request->trailer_type, function ($query, $type) {
                return $query->byTrailerType($type);
            })
            ->when($request->state, function ($query, $state) {
                return $query->byState($state);
            })
            ->get(['id', 'company_name', 'mc_number', 'city', 'state', 'current_location', 'current_route', 'trailer_types', 'rating', 'phone', 'available_capacity']);

        return response()->json($carriers);
    }
}