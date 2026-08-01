import { Head, usePage, router } from '@inertiajs/react';
import {
    Car,
    ClipboardList,
    DollarSign,
    FileText,
    MoreHorizontal,
    TrendingUp,
    Users,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
    Calendar,
    RefreshCw,
    Ship,
    CheckCircle,
    AlertCircle,
    UserCheck,
    XCircle,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import type { User } from '@/types';

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────
type DashboardStats = {
    totalSales: number;        // <- This should be from Orders
    monthSales: number;        // <- This should be from Orders
    totalRevenue: number;      // <- This should be from Orders
    monthRevenue: number;      // <- This should be from Orders
    totalBookings: number;
    monthBookings: number;
    totalCustomers: number;
    newCustomersThisWeek: number;
    totalInvoices: number;
    totalPayments: number;
    pendingPayments: number;
    ushipLeads: number;
    ushipLeadsToday: number;
    ushipLeadsNew: number;
    ushipLeadsAssigned: number;
    ushipLeadsInProgress: number;
    ushipLeadsCompleted: number;
    ushipLeadsCancelled: number;
    activeCarriers: number;
    totalOrders: number;
    recentLeads: any[];
    chartData: { date: string; sales: number; customers: number }[];
    paymentStats: {
        paid: number;
        pending: number;
        total: number;
    };
};

type Props = {
    stats?: DashboardStats;
    auth?: { user: User };
};

// Default stats for initial load
const defaultStats: DashboardStats = {
    totalSales: 0,
    monthSales: 0,
    totalRevenue: 0,
    monthRevenue: 0,
    totalBookings: 0,
    monthBookings: 0,
    totalCustomers: 0,
    newCustomersThisWeek: 0,
    totalInvoices: 0,
    totalPayments: 0,
    pendingPayments: 0,
    ushipLeads: 0,
    ushipLeadsToday: 0,
    ushipLeadsNew: 0,
    ushipLeadsAssigned: 0,
    ushipLeadsInProgress: 0,
    ushipLeadsCompleted: 0,
    ushipLeadsCancelled: 0,
    activeCarriers: 0,
    totalOrders: 0,
    recentLeads: [],
    chartData: [],
    paymentStats: {
        paid: 0,
        pending: 0,
        total: 0,
    },
};

// ─────────────────────────────────────────
// Stat Card
// ─────────────────────────────────────────
function StatCard({
    title,
    period,
    value,
    prefix,
    change,
    positive,
    icon: Icon,
    iconBg,
    iconColor,
    titleColor,
    isLoading = false,
}: {
    title: string;
    period: string;
    value: string;
    prefix?: string;
    change: string;
    positive: boolean;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    titleColor: string;
    isLoading?: boolean;
}) {
    return (
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card px-5 py-4 shadow-sm min-w-0">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold" style={{ color: titleColor }}>
                        {title}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">| {period}</span>
                </div>
                <button className="rounded-md p-1 hover:bg-muted transition-colors">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </button>
            </div>

            <div className="flex items-center gap-4">
                <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: iconBg }}
                >
                    <Icon className="h-6 w-6" style={{ color: iconColor }} />
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                    {isLoading ? (
                        <div className="h-8 w-24 animate-pulse rounded bg-muted" />
                    ) : (
                        <div className="flex items-baseline gap-1">
                            {prefix && (
                                <span className="text-xs font-medium text-muted-foreground">{prefix}</span>
                            )}
                            <span className="text-2xl font-extrabold text-foreground leading-none">
                                {value}
                            </span>
                        </div>
                    )}
                    <div className="flex items-center gap-1">
                        {positive ? (
                            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                            <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
                        )}
                        <span
                            className="text-xs font-semibold"
                            style={{ color: positive ? '#10b981' : '#ef4444' }}
                        >
                            {change}
                        </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                        Last Update: {new Date().toLocaleTimeString()}
                    </span>
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────
// Bar Chart
// ─────────────────────────────────────────
function BarChart({ data }: { data: { date: string; sales: number; customers: number }[] }) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-30 text-muted-foreground text-sm">
                No data available
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => Math.max(d.sales, d.customers)), 1);

    return (
        <div className="w-full" style={{ height: 120 }}>
            <div className="flex items-end gap-2 h-full">
                {data.map((item, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full">
                        <div className="flex flex-col items-center gap-1 w-full h-full justify-end">
                            <div
                                className="w-full rounded-t transition-all duration-500"
                                style={{
                                    height: `${(item.sales / maxValue) * 80}%`,
                                    backgroundColor: '#00AEEF',
                                    minHeight: '2px',
                                }}
                            />
                            <div
                                className="w-full rounded-t transition-all duration-500"
                                style={{
                                    height: `${(item.customers / maxValue) * 60}%`,
                                    backgroundColor: 'var(--color-border, #e2e8f0)',
                                    minHeight: '2px',
                                }}
                            />
                        </div>
                        <span className="text-[10px] text-muted-foreground rotate-45 origin-top-left whitespace-nowrap">
                            {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────
// Donut Chart
// ─────────────────────────────────────────
function DonutChart({ paid, pending, total }: { paid: number; pending: number; total: number }) {
    const size = 140;
    const r = 50;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const paidPercent = total > 0 ? paid / total : 0;
    const paidDash = paidPercent * circ;

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke="var(--color-border, #e2e8f0)"
                strokeWidth="16"
            />
            <circle
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke="#00AEEF"
                strokeWidth="16"
                strokeDasharray={`${paidDash} ${circ - paidDash}`}
                strokeDashoffset={circ * 0.25}
                strokeLinecap="round"
                className="transition-all duration-1000"
            />
            <text
                x={cx} y={cy - 8}
                textAnchor="middle"
                fill="currentColor"
                fontSize="10"
                fontWeight="600"
                opacity="0.6"
            >
                Total
            </text>
            <text
                x={cx} y={cy + 12}
                textAnchor="middle"
                fill="currentColor"
                fontSize="16"
                fontWeight="800"
            >
                ${total.toLocaleString()}
            </text>
        </svg>
    );
}

// ─────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────
export default function SalesDashboard({ stats = defaultStats, auth }: Props) {
    const user = auth?.user || { name: 'User', email: 'user@example.com' };
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const [isLoading, setIsLoading] = useState(false);
    const [localStats, setLocalStats] = useState(stats || defaultStats);

    useEffect(() => {
        if (stats) {
            setLocalStats(stats);
        }
    }, [stats]);

    useEffect(() => {
        const interval = setInterval(() => {
            refreshData();
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const refreshData = () => {
        setIsLoading(true);
        router.reload({
            only: ['stats'],
            onFinish: () => setIsLoading(false),
        });
    };

    // ✅ Get current month name
    const monthName = new Date().toLocaleString('default', { month: 'long' });

    // ✅ Calculate percentages
    const salesChange = localStats?.totalSales > 0 
        ? ((localStats?.monthSales || 0) / (localStats?.totalSales || 1) * 100).toFixed(1)
        : '0';
    
    const revenueChange = localStats?.totalRevenue > 0 
        ? ((localStats?.monthRevenue || 0) / (localStats?.totalRevenue || 1) * 100).toFixed(1)
        : '0';
    
    const bookingsChange = localStats?.totalBookings > 0 
        ? ((localStats?.monthBookings || 0) / (localStats?.totalBookings || 1) * 100).toFixed(1)
        : '0';

    // Top Cards
    const topCards = [
        {
            title: 'Sales',
            period: monthName,
            value: (localStats?.monthSales ?? 0).toFixed(2),
            prefix: 'USD',
            change: `${salesChange}%`,
            positive: (localStats?.monthSales ?? 0) > 0,
            icon: TrendingUp,
            iconBg: '#eff6ff',
            iconColor: '#3b82f6',
            titleColor: '#3b82f6',
            isLoading,
        },
        {
            title: 'Revenue',
            period: monthName,
            value: (localStats?.monthRevenue ?? 0).toFixed(2),
            prefix: 'USD',
            change: `${revenueChange}%`,
            positive: (localStats?.monthRevenue ?? 0) > 0,
            icon: DollarSign,
            iconBg: '#fff7ed',
            iconColor: '#f97316',
            titleColor: '#f97316',
            isLoading,
        },
        {
            title: 'Bookings',
            period: monthName,
            value: (localStats?.monthBookings ?? 0).toString(),
            change: `${bookingsChange}%`,
            positive: (localStats?.monthBookings ?? 0) > 0,
            icon: Clock,
            iconBg: '#f0fdf4',
            iconColor: '#22c55e',
            titleColor: '#22c55e',
            isLoading,
        },
        {
            title: 'Leads',
            period: 'This Week',
            value: (localStats?.totalCustomers ?? 0).toString(),
            change: `+${localStats?.newCustomersThisWeek ?? 0} this week`,
            positive: true,
            icon: Users,
            iconBg: '#fdf4ff',
            iconColor: '#a855f7',
            titleColor: '#a855f7',
            isLoading,
        },
    ];

    // Bottom Cards - Full UShip Stats
    const bottomCards = [
    {
        title: 'Total UShip Leads',
        period: monthName, // ✅ "All Time" ki jagah monthName (e.g., "January")
        value: (localStats?.ushipLeads ?? 0).toString(),
        change: `${(localStats?.ushipLeadsToday ?? 0) > 0 ? `+${localStats?.ushipLeadsToday} today` : 'No new leads'}`,
        positive: (localStats?.ushipLeadsToday ?? 0) > 0,
        icon: Ship,
        iconBg: '#e0f2fe',
        iconColor: '#0284c7',
        titleColor: '#0284c7',
        isLoading,
    },
        {
            title: 'New Leads',
            period: 'Today',
            value: (localStats?.ushipLeadsToday ?? 0).toString(),
            change: `${(localStats?.ushipLeadsNew ?? 0) > 0 ? `${localStats?.ushipLeadsNew} new` : 'No new'}`,
            positive: (localStats?.ushipLeadsNew ?? 0) > 0,
            icon: FileText,
            iconBg: '#eff6ff',
            iconColor: '#3b82f6',
            titleColor: '#3b82f6',
            isLoading,
        },
        {
            title: 'Assigned',
            period: 'Total',
            value: (localStats?.ushipLeadsAssigned ?? 0).toString(),
            change: `${(localStats?.ushipLeadsAssigned ?? 0) > 0 ? 'Active' : 'None'}`,
            positive: (localStats?.ushipLeadsAssigned ?? 0) > 0,
            icon: UserCheck,
            iconBg: '#fef3c7',
            iconColor: '#d97706',
            titleColor: '#d97706',
            isLoading,
        },
        {
            title: 'In Progress',
            period: 'Total',
            value: (localStats?.ushipLeadsInProgress ?? 0).toString(),
            change: `${(localStats?.ushipLeadsInProgress ?? 0) > 0 ? 'Active' : 'None'}`,
            positive: (localStats?.ushipLeadsInProgress ?? 0) > 0,
            icon: Clock,
            iconBg: '#dbeafe',
            iconColor: '#2563eb',
            titleColor: '#2563eb',
            isLoading,
        },
        {
            title: 'Completed',
            period: 'Total',
            value: (localStats?.ushipLeadsCompleted ?? 0).toString(),
            change: `${(localStats?.ushipLeadsCompleted ?? 0) > 0 ? 'Done' : 'None'}`,
            positive: (localStats?.ushipLeadsCompleted ?? 0) > 0,
            icon: CheckCircle,
            iconBg: '#d1fae5',
            iconColor: '#059669',
            titleColor: '#059669',
            isLoading,
        },
        {
            title: 'Cancelled',
            period: 'Total',
            value: (localStats?.ushipLeadsCancelled ?? 0).toString(),
            change: `${(localStats?.ushipLeadsCancelled ?? 0) > 0 ? 'Cancelled' : 'None'}`,
            positive: false,
            icon: XCircle,
            iconBg: '#fee2e2',
            iconColor: '#dc2626',
            titleColor: '#dc2626',
            isLoading,
        },
    ];

    const statusStyle: Record<string, { bg: string; color: string }> = {
        'New': { bg: '#eff6ff', color: '#3b82f6' },
        'Assigned': { bg: '#fef3c7', color: '#d97706' },
        'In Progress': { bg: '#dbeafe', color: '#2563eb' },
        'Completed': { bg: '#d1fae5', color: '#059669' },
        'Cancelled': { bg: '#fee2e2', color: '#dc2626' },
        'Quote Sent': { bg: '#fefce8', color: '#ca8a04' },
        'Negotiating': { bg: '#fff7ed', color: '#ea580c' },
        'Booked': { bg: '#f0fdf4', color: '#16a34a' },
        'Lost': { bg: '#fef2f2', color: '#dc2626' },
        'Pending': { bg: '#fefce8', color: '#ca8a04' },
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-6 max-w-full">
                {/* ── Page header ── */}
                <div className="flex items-end justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home &nbsp;/&nbsp;
                            <span className="font-medium text-foreground">Dashboard</span>
                        </p>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                            Dashboard
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={refreshData}
                            disabled={isLoading}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <div
                            className="hidden sm:flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                            style={{ background: 'rgba(0,174,239,0.1)', color: '#00AEEF' }}
                        >
                            <span className="h-2 w-2 rounded-full bg-[#00AEEF] animate-pulse" />
                            {greeting}, {user.name?.split(' ')[0] || 'User'}
                        </div>
                    </div>
                </div>

                {/* ── Row 1: 4 stat cards ── */}
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    {topCards.map((c) => (
                        <StatCard key={c.title} {...c} />
                    ))}
                </div>

                {/* ── Row 2: Reports + Total Amount ── */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-2 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-foreground">Reports</span>
                                <span className="text-xs text-muted-foreground">| Last 7 Days</span>
                            </div>
                            <button className="rounded-md p-1 hover:bg-muted transition-colors">
                                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                            </button>
                        </div>
                        <BarChart data={localStats?.chartData || []} />
                        <div className="flex items-center gap-5 mt-3 border-t border-border pt-3">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#00AEEF]" />
                                <span className="text-xs text-muted-foreground">Sales</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full border border-border bg-muted" />
                                <span className="text-xs text-muted-foreground">Customers</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-foreground">Total Amount</span>
                                <span className="text-xs text-muted-foreground">| Today</span>
                            </div>
                            <button className="rounded-md p-1 hover:bg-muted transition-colors">
                                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                            </button>
                        </div>
                        <div className="flex flex-1 flex-col items-center justify-center gap-4">
                            <DonutChart
                                paid={localStats?.paymentStats?.paid ?? 0}
                                pending={localStats?.paymentStats?.pending ?? 0}
                                total={localStats?.paymentStats?.total ?? 0}
                            />
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full border border-border bg-muted" />
                                    <span className="text-xs text-muted-foreground">
                                        Pending (${(localStats?.paymentStats?.pending ?? 0).toFixed(2)})
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#00AEEF]" />
                                    <span className="text-xs text-muted-foreground">
                                        Paid (${(localStats?.paymentStats?.paid ?? 0).toFixed(2)})
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Row 3: UShip Stats Cards ── */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {bottomCards.map((c) => (
                        <StatCard key={c.title + '-b'} {...c} />
                    ))}
                </div>

                {/* ── Row 4: Recent UShip Leads table ── */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-wrap gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-base font-bold text-foreground">Recent UShip Leads</span>
                                <span className="rounded-full bg-[#00AEEF]/10 px-2 py-0.5 text-xs font-semibold text-[#00AEEF]">
                                    {localStats?.recentLeads?.length || 0} total
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Latest UShip transport enquiries
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={refreshData}
                                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold border border-border hover:bg-muted transition-colors"
                            >
                                <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <a
                                href="/uship/leads"
                                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                                style={{ background: '#00AEEF', color: '#fff' }}
                            >
                                View all
                                <ArrowUpRight className="h-3 w-3" />
                            </a>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    {['#', 'Customer', 'Vehicle', 'Pickup', 'Delivery', 'Amount', 'Status', 'Date'].map((h) => (
                                        <th
                                            key={h}
                                            className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {!localStats?.recentLeads || localStats.recentLeads.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted-foreground">
                                            No UShip leads found
                                        </td>
                                    </tr>
                                ) : (
                                    localStats.recentLeads.map((lead: any, idx: number) => {
                                        const s = statusStyle[lead.status] ?? { bg: '#f1f5f9', color: '#64748b' };

                                        return (
                                            <tr
                                                key={lead.id}
                                                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                                                onClick={() => router.get(`/uship/leads/${lead.id}`)}
                                            >
                                                <td className="px-5 py-4 text-sm text-muted-foreground">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                                                            style={{ background: '#1a2b4a' }}
                                                        >
                                                            {lead.name?.split(' ').map((n: string) => n[0]).join('') || '??'}
                                                        </div>
                                                        <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                                                            {lead.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-sm text-foreground">
                                                    {lead.vehicle || 'N/A'}
                                                </td>
                                                <td className="px-5 py-4 text-sm text-muted-foreground">
                                                    {lead.from || 'N/A'}
                                                </td>
                                                <td className="px-5 py-4 text-sm text-muted-foreground">
                                                    {lead.to || 'N/A'}
                                                </td>
                                                <td className="px-5 py-4 text-sm font-semibold text-foreground">
                                                    ${Number(lead.amount)?.toFixed(2) || '0.00'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap"
                                                        style={{ backgroundColor: s.bg, color: s.color }}
                                                    >
                                                        <span
                                                            className="mr-1.5 h-1.5 w-1.5 rounded-full"
                                                            style={{ backgroundColor: s.color }}
                                                        />
                                                        {lead.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-sm text-muted-foreground whitespace-nowrap">
                                                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}