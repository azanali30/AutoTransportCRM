<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\UshipLead;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssignedLeadController extends Controller
{
    /**
     * Display leads assigned to the logged-in sales agent.
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();

        $leads = UshipLead::with(['ushipAgent', 'salesAgent'])
            ->where('sales_agent_id', $user->id)
            ->when($request->search, function ($query, $search) {
                $query->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('vin', 'like', "%{$search}%")
                    ->orWhere('make', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->category, function ($query, $category) {
                $query->where('category', $category);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        $categories = UshipLead::where('sales_agent_id', $user->id)
            ->distinct()
            ->pluck('category')
            ->filter()
            ->sort()
            ->values();

        return Inertia::render('sales/assigned-leads', [
            'leads' => $leads,
            'filters' => $request->only(['search', 'per_page', 'status', 'category']),
            'totalCount' => UshipLead::where('sales_agent_id', $user->id)->count(),
            'categories' => $categories,
            'statuses' => ['New', 'Assigned', 'In Progress', 'Completed', 'Cancelled'],
        ]);
    }

    /**
     * Display the specified assigned lead.
     */
    public function show($id): Response
    {
        $lead = UshipLead::with(['ushipAgent', 'salesAgent'])
            ->where('sales_agent_id', auth()->id())
            ->findOrFail($id);

        return Inertia::render('sales/assigned-lead-detail', [
            'lead' => $lead,
        ]);
    }

    /**
     * Update the status of an assigned lead.
     */
    public function updateStatus(Request $request, $id)
    {
        $lead = UshipLead::where('sales_agent_id', auth()->id())
            ->findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:New,Assigned,In Progress,Completed,Cancelled',
        ]);

        $lead->update($validated);

        // Return back with success message (Inertia response)
        return redirect()->back()->with('success', 'Lead status updated successfully.');
    }

    /**
     * Add notes to an assigned lead.
     */
    public function addNote(Request $request, $id)
    {
        $lead = UshipLead::where('sales_agent_id', auth()->id())
            ->findOrFail($id);

        $validated = $request->validate([
            'notes' => 'required|string',
        ]);

        $lead->update([
            'notes' => ($lead->notes ? $lead->notes."\n\n" : '').
                '[Added by '.auth()->user()->name.' on '.now()->toDateTimeString()."]\n".
                $validated['notes'],
        ]);

        return redirect()->back()->with('success', 'Note added successfully.');
    }

    /**
     * Convert lead to quote.
     */
    public function convertToQuote(Request $request, $id)
    {
        $lead = UshipLead::where('sales_agent_id', auth()->id())
            ->findOrFail($id);

        $lead->update([
            'status' => 'In Progress',
        ]);

        return redirect()->back()->with('success', 'Lead converted to quote successfully.');
    }
}
