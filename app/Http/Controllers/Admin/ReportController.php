<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Models\UshipLead;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $month = (int) ($request->month ?? now()->month);
        $year = (int) ($request->year ?? now()->year);

        $startDate = Carbon::create($year, $month, 1)->startOfMonth();
        $endDate = Carbon::create($year, $month, 1)->endOfMonth();

        // ── Overview (whole CRM, selected month) ─────────────────
        $monthBookings = Booking::whereBetween('created_at', [$startDate, $endDate])->get();

        $totalOrders = $monthBookings->count();
        $totalRevenue = (float) $monthBookings->sum('sales_amount');
        $totalProfit = (float) $monthBookings->sum(
            fn ($b) => (float) $b->sales_amount - (float) $b->dispatcher_amount
        );
        $totalUshipOrders = $monthBookings->where('order_source', 'uship')->count();
        $totalColdOutreachOrders = $monthBookings->where('order_source', 'cold_outreach')->count();

        $totalUshipLeads = UshipLead::whereBetween('created_at', [$startDate, $endDate])->count();

        $totalPaymentsCollected = (float) Payment::where('status', 'Completed')
            ->whereBetween('payment_date', [$startDate, $endDate])
            ->sum('amount');

        // ── Per Sales Agent performance ───────────────────────────
        $salesAgents = User::where('role', User::ROLE_SALES_AGENT)
            ->where('status', 'active')
            ->get();

        $agentPerformance = $salesAgents->map(function ($agent) use ($startDate, $endDate) {
            $bookings = Booking::where('booked_by', $agent->id)
                ->whereBetween('created_at', [$startDate, $endDate])
                ->get();

            $ushipLeadsCount = UshipLead::where('sales_agent_id', $agent->id)
                ->whereBetween('created_at', [$startDate, $endDate])
                ->count();

            $ushipOrders = $bookings->where('order_source', 'uship')->count();
            $coldOutreachOrders = $bookings->where('order_source', 'cold_outreach')->count();
            $totalSales = (float) $bookings->sum('sales_amount');
            $totalProfit = (float) $bookings->sum(
                fn ($b) => (float) $b->sales_amount - (float) $b->dispatcher_amount
            );

            return [
                'id' => $agent->id,
                'name' => $agent->name,
                'avatar' => $agent->avatar,
                'uship_leads' => $ushipLeadsCount,
                'total_orders' => $bookings->count(),
                'uship_orders' => $ushipOrders,
                'cold_outreach_orders' => $coldOutreachOrders,
                'total_sales' => round($totalSales, 2),
                'total_profit' => round($totalProfit, 2),
            ];
        })->sortByDesc('total_sales')->values();

        // ── Per UShip Agent performance ───────────────────────────
        $ushipAgents = User::where('role', User::ROLE_USHIP_AGENT)
            ->where('status', 'active')
            ->get();

        $ushipAgentPerformance = $ushipAgents->map(function ($agent) use ($startDate, $endDate) {
            $leads = UshipLead::where('assigned_by', $agent->id)
                ->whereBetween('created_at', [$startDate, $endDate])
                ->get();

            return [
                'id' => $agent->id,
                'name' => $agent->name,
                'avatar' => $agent->avatar,
                'total_leads' => $leads->count(),
                'assigned_leads' => $leads->whereNotNull('sales_agent_id')->count(),
                'completed_leads' => $leads->where('status', 'Completed')->count(),
                'pending_leads' => $leads->where('status', 'New')->count(),
            ];
        })->sortByDesc('total_leads')->values();

        // ── Last 6 months trend (for the chart) ───────────────────
        $monthlyTrend = collect(range(5, 0))->map(function ($i) {
            $date = now()->subMonths($i);
            $start = $date->copy()->startOfMonth();
            $end = $date->copy()->endOfMonth();

            $bookings = Booking::whereBetween('created_at', [$start, $end])->get();

            return [
                'month' => $date->format('M Y'),
                'orders' => $bookings->count(),
                'revenue' => (float) $bookings->sum('sales_amount'),
                'uship_leads' => UshipLead::whereBetween('created_at', [$start, $end])->count(),
            ];
        })->values();

        return Inertia::render('admin/reports', [
            'filters' => ['month' => $month, 'year' => $year],
            'overview' => [
                'totalOrders' => $totalOrders,
                'totalRevenue' => round($totalRevenue, 2),
                'totalProfit' => round($totalProfit, 2),
                'totalUshipOrders' => $totalUshipOrders,
                'totalColdOutreachOrders' => $totalColdOutreachOrders,
                'totalUshipLeads' => $totalUshipLeads,
                'totalPaymentsCollected' => round($totalPaymentsCollected, 2),
            ],
            'agentPerformance' => $agentPerformance,
            'ushipAgentPerformance' => $ushipAgentPerformance,
            'monthlyTrend' => $monthlyTrend,
        ]);
    }
}
