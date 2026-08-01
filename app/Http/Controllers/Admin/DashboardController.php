<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Carrier;
use App\Models\Customer;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        // ── User Stats ──────────────────────────────────────────────
        $totalUsers = User::count();
        $newUsersThisMonth = User::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->count();

        // ── Customer Stats ──────────────────────────────────────────
        $totalCustomers = Customer::count();
        $newCustomersThisWeek = Customer::where('created_at', '>=', Carbon::now()->subDays(7))->count();

        // ── Booking Stats ──────────────────────────────────────────
        $totalBookings = Booking::count();
        $pendingBookings = Booking::where('request_status', 'Pending')->count();
        $completedBookings = Booking::where('request_status', 'Completed')->count();
        $cancelledBookings = Booking::where('request_status', 'Cancelled')->count();

        // ── Revenue Stats (✅ dispatcher_amount = profit) ──────────
        $totalDispatcherAmount = Booking::sum('dispatcher_amount') ?? 0;
        $totalSalesAmount = Booking::sum('sales_amount') ?? 0;

        // Revenue this month (dispatcher_amount)
        $revenueThisMonth = Booking::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->sum('dispatcher_amount') ?? 0;

        // Revenue growth (compare with last month)
        $lastMonthRevenue = Booking::whereMonth('created_at', Carbon::now()->subMonth()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->sum('dispatcher_amount') ?? 0;

        $revenueGrowth = $lastMonthRevenue > 0
            ? round((($revenueThisMonth - $lastMonthRevenue) / $lastMonthRevenue) * 100, 1)
            : 0;

        // ── Carrier Stats ──────────────────────────────────────────
        $totalCarriers = Carrier::count();

        // ── Recent Activity ──────────────────────────────────────────
        $recentActivity = collect();

        // Recent bookings
        $recentBookings = Booking::with(['customer', 'bookedBy'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => $booking->id,
                    'type' => 'booking',
                    'message' => "New booking #{$booking->reference} created by {$booking->bookedBy?->name}",
                    'user' => $booking->bookedBy?->name ?? 'System',
                    'created_at' => $booking->created_at,
                    'url' => route('admin.bookings.show', $booking->id),
                ];
            });

        // Recent users
        $recentUsers = User::latest()
            ->limit(5)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'type' => 'user',
                    'message' => "New user registered: {$user->name} ({$user->email})",
                    'user' => $user->name,
                    'created_at' => $user->created_at,
                    'url' => route('admin.users.show', $user->id),
                ];
            });

        // Recent customers
        $recentCustomers = Customer::latest()
            ->limit(5)
            ->get()
            ->map(function ($customer) {
                return [
                    'id' => $customer->id,
                    'type' => 'customer',
                    'message' => "New customer added: {$customer->name}",
                    'user' => $customer->createdBy?->name ?? 'System',
                    'created_at' => $customer->created_at,
                    'url' => route('admin.customers.show', $customer->id),
                ];
            });

        $recentActivity = $recentBookings
            ->concat($recentUsers)
            ->concat($recentCustomers)
            ->sortByDesc('created_at')
            ->take(10)
            ->values();

        $stats = [
            'totalUsers' => $totalUsers,
            'totalCustomers' => $totalCustomers,
            'totalBookings' => $totalBookings,
            'totalRevenue' => $totalDispatcherAmount,  // ✅ dispatcher_amount (profit)
            'totalCarriers' => $totalCarriers,
            'pendingBookings' => $pendingBookings,
            'completedBookings' => $completedBookings,
            'cancelledBookings' => $cancelledBookings,
            'newUsersThisMonth' => $newUsersThisMonth,
            'newCustomersThisWeek' => $newCustomersThisWeek,
            'revenueThisMonth' => $revenueThisMonth,   // ✅ dispatcher_amount this month
            'revenueGrowth' => $revenueGrowth,
            'totalSalesAmount' => $totalSalesAmount,   // ✅ For reference
            'totalDispatcherAmount' => $totalDispatcherAmount, // ✅ Total profit
        ];

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recentActivity' => $recentActivity,
            'auth' => ['user' => auth()->user()],
        ]);
    }
}
