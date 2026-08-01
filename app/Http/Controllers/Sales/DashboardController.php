<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\UshipLead;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = auth()->user();
        $today = Carbon::today();
        $weekAgo = Carbon::now()->subDays(7);
        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;

        // ─── Sales = Total Booking Amount ────────────────────────────
        $totalSales = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })->sum('sales_amount') ?? 0;

        // ✅ FIXED: Month Sales (for the dashboard card)
        $monthSales = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->sum('sales_amount') ?? 0;

        $todaySales = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->whereDate('created_at', $today)
            ->sum('sales_amount') ?? 0;

        // ─── Revenue = Profit (Dispatcher Amount) ──────────────────────
        $totalRevenue = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })->sum('dispatcher_amount') ?? 0;

        $monthRevenue = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->sum('dispatcher_amount') ?? 0;

        // ─── Bookings (Filtered by Agent) ────────────────────────────────
        $totalBookings = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })->count();

        // ✅ FIXED: Month Bookings (for the dashboard card)
        $monthBookings = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->count();

        $todayBookings = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->whereDate('created_at', $today)
            ->count();

        // ─── Customers (Filtered by Agent) ──────────────────────────────
        $totalCustomers = Customer::when(!$user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })->count();

        $newCustomersThisWeek = Customer::when(!$user->isAdmin(), function ($query) use ($user) {
            return $query->where('created_by', $user->id);
        })
            ->where('created_at', '>=', $weekAgo)
            ->count();

        // ─── Invoices & Payments (Filtered by Agent) ─────────────────────
        $totalInvoices = Invoice::when(!$user->isAdmin(), function ($query) use ($user) {
            return $query->whereHas('booking', function ($q) use ($user) {
                $q->where('booked_by', $user->id);
            });
        })->count();

        $totalPayments = Payment::whereHas('order', function ($query) use ($user) {
            if (!$user->isAdmin() && !$user->isDispatcher()) {
                $query->where('booked_by', $user->id);
            }
        })
            ->where('status', 'Completed')
            ->sum('amount') ?? 0;

        $pendingPayments = Payment::whereHas('order', function ($query) use ($user) {
            if (!$user->isAdmin() && !$user->isDispatcher()) {
                $query->where('booked_by', $user->id);
            }
        })
            ->where('status', 'Pending')
            ->sum('amount') ?? 0;

        // ─── UShip Leads (Filtered by Agent) ─────────────────────────────
        // ✅ These stay as is - they're for the UShip leads cards
        $ushipLeads = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })->count();

        $ushipLeadsToday = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->whereDate('created_at', $today)
            ->count();

        $ushipLeadsNew = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->where('status', 'New')
            ->count();

        $ushipLeadsAssigned = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->where('status', 'Assigned')
            ->count();

        $ushipLeadsInProgress = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->where('status', 'In Progress')
            ->count();

        $ushipLeadsCompleted = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->where('status', 'Completed')
            ->count();

        $ushipLeadsCancelled = UshipLead::when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
            return $query->where('sales_agent_id', $user->id);
        })
            ->where('status', 'Cancelled')
            ->count();

        // ─── Orders (Filtered by Agent) ──────────────────────────────────
        $totalOrders = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user) {
            return $query->where('booked_by', $user->id);
        })
            ->where('request_status', 'Confirmed')
            ->count();

        // ─── Chart Data (Filtered by Agent) ──────────────────────────────
        $chartData = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);

            // ✅ Chart sales = sales_amount from bookings
            $sales = Booking::when(!$user->isAdmin() && !$user->isDispatcher(), function ($query) use ($user, $date) {
                return $query->where('booked_by', $user->id)
                    ->whereDate('created_at', $date);
            })
                ->sum('sales_amount') ?? 0;

            $customers = Customer::when(!$user->isAdmin(), function ($query) use ($user, $date) {
                return $query->where('created_by', $user->id)
                    ->whereDate('created_at', $date);
            })->count();

            $chartData[] = [
                'date' => $date->toDateString(),
                'sales' => (float) $sales,
                'customers' => (int) $customers,
            ];
        }

        // ─── Payment Stats (Filtered by Agent) ───────────────────────────
        $paymentStats = [
            'paid' => Payment::whereHas('order', function ($query) use ($user) {
                if (!$user->isAdmin() && !$user->isDispatcher()) {
                    $query->where('booked_by', $user->id);
                }
            })
                ->where('status', 'Completed')
                ->sum('amount') ?? 0,
            'pending' => Payment::whereHas('order', function ($query) use ($user) {
                if (!$user->isAdmin() && !$user->isDispatcher()) {
                    $query->where('booked_by', $user->id);
                }
            })
                ->where('status', 'Pending')
                ->sum('amount') ?? 0,
            'total' => Payment::whereHas('order', function ($query) use ($user) {
                if (!$user->isAdmin() && !$user->isDispatcher()) {
                    $query->where('booked_by', $user->id);
                }
            })
                ->sum('amount') ?? 0,
        ];

        // ─── Recent UShip Leads (Filtered by Agent) ──────────────────────
        $recentLeads = UshipLead::with(['ushipAgent', 'salesAgent'])
            ->when(!$user->isAdmin() && !$user->isUshipAgent(), function ($query) use ($user) {
                return $query->where('sales_agent_id', $user->id);
            })
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($lead) {
                return [
                    'id' => $lead->id,
                    'name' => $lead->customer_name ?? 'Unknown',
                    'vehicle' => ($lead->year ?? '').' '.($lead->make ?? '').' '.($lead->model ?? ''),
                    'from' => $lead->pickup_city ? $lead->pickup_city.', '.$lead->pickup_state : 'N/A',
                    'to' => $lead->delivery_city ? $lead->delivery_city.', '.$lead->delivery_state : 'N/A',
                    'amount' => (float) ($lead->lowest_offer ?? 0),
                    'status' => $lead->status ?? 'New',
                    'created_at' => $lead->created_at,
                ];
            });

        // ─── Build Stats Array ────────────────────────────────────────────
        $stats = [
            // ✅ Sales from BOOKINGS (Orders)
            'totalSales' => (float) $totalSales,
            'monthSales' => (float) $monthSales,      // ✅ FIXED: Added this
            'todaySales' => (float) $todaySales,
            
            // ✅ Revenue from BOOKINGS (Orders)
            'totalRevenue' => (float) $totalRevenue,
            'monthRevenue' => (float) $monthRevenue,
            
            // ✅ Bookings from BOOKINGS (Orders)
            'totalBookings' => (int) $totalBookings,
            'monthBookings' => (int) $monthBookings,   // ✅ FIXED: Added this
            'todayBookings' => (int) $todayBookings,
            
            // Customers
            'totalCustomers' => (int) $totalCustomers,
            'newCustomersThisWeek' => (int) $newCustomersThisWeek,
            
            // Invoices & Payments
            'totalInvoices' => (int) $totalInvoices,
            'totalPayments' => (float) $totalPayments,
            'pendingPayments' => (float) $pendingPayments,
            
            // ✅ UShip Leads (separate - for the bottom cards)
            'ushipLeads' => (int) $ushipLeads,
            'ushipLeadsToday' => (int) $ushipLeadsToday,
            'ushipLeadsNew' => (int) $ushipLeadsNew,
            'ushipLeadsAssigned' => (int) $ushipLeadsAssigned,
            'ushipLeadsInProgress' => (int) $ushipLeadsInProgress,
            'ushipLeadsCompleted' => (int) $ushipLeadsCompleted,
            'ushipLeadsCancelled' => (int) $ushipLeadsCancelled,
            
            'activeCarriers' => 24,
            'totalOrders' => (int) $totalOrders,
            'recentLeads' => $recentLeads,
            'chartData' => $chartData,
            'paymentStats' => [
                'paid' => (float) $paymentStats['paid'],
                'pending' => (float) $paymentStats['pending'],
                'total' => (float) $paymentStats['total'],
            ],
        ];

        return Inertia::render('sales/dashboard', [
            'stats' => $stats,
        ]);
    }
}