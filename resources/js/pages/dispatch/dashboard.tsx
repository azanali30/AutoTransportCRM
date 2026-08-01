import { Head, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    ClipboardList,
    Truck,
    UserCog,
    Bell,
    Clock,
    CheckCircle,
    AlertCircle,
    TrendingUp,
    TrendingDown,
    RefreshCw,
    MapPin,
    Calendar,
    Users,
    ArrowUpRight,
    Eye,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Stats = {
    totalOrders: number;
    pendingOrders: number;
    inTransitOrders: number;
    deliveredOrders: number;
    totalDrivers: number;
    availableDrivers: number;
    busyDrivers: number;
    todayDeliveries: number;
};

type RecentOrder = {
    id: number;
    reference: string;
    customer_name: string;
    pickup_city: string;
    pickup_state: string;
    delivery_city: string;
    delivery_state: string;
    status: string;
    driver_name: string;
    created_at: string;
    scheduled_at: string;
};

type Props = {
    stats?: Stats;
    recentOrders?: RecentOrder[];
    auth?: { user: any };
};

// Default stats for initial load
const defaultStats: Stats = {
    totalOrders: 0,
    pendingOrders: 0,
    inTransitOrders: 0,
    deliveredOrders: 0,
    totalDrivers: 0,
    availableDrivers: 0,
    busyDrivers: 0,
    todayDeliveries: 0,
};

// ✅ Keys are normalized (lowercase, spaces instead of _ / -) so DB values like
// "in_transit", "IN TRANSIT", or "In-Transit" all resolve to the same style.
// Add any additional statuses your DB uses here.
const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
    'pending': { bg: '#fef3c7', color: '#d97706', label: 'Pending' },
    'confirmed': { bg: '#eff6ff', color: '#3b82f6', label: 'Confirmed' },
    'assigned': { bg: '#ede9fe', color: '#7c3aed', label: 'Assigned' },
    'dispatched': { bg: '#ede9fe', color: '#7c3aed', label: 'Dispatched' },
    'picked up': { bg: '#e0f2fe', color: '#0284c7', label: 'Picked Up' },
    'in transit': { bg: '#dbeafe', color: '#2563eb', label: 'In Transit' },
    'delivered': { bg: '#d1fae5', color: '#059669', label: 'Delivered' },
    'completed': { bg: '#d1fae5', color: '#059669', label: 'Completed' },
    'cancelled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
    'canceled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
    'on hold': { bg: '#fee2e2', color: '#b91c1c', label: 'On Hold' },
};

// Normalizes any status string coming from the database ("in_transit",
// "IN-TRANSIT", " In Transit ") into the lookup key used above.
function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

function StatusBadge({ status }: { status: string }) {
    const key = normalizeStatus(status);
    // ✅ Falls back to a neutral badge that still shows the REAL status text
    // instead of silently forcing everything to "Pending" when the DB value
    // doesn't match a known key — this was the bug causing the column to
    // look like it never changed.
    const style = statusStyles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };

    return (
        <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

function StatCard({ title, value, icon: Icon, change, positive, color, isLoading = false }: {
    title: string;
    value: string | number;
    icon: any;
    change?: string;
    positive?: boolean;
    color: string;
    isLoading?: boolean;
}) {
    return (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    {isLoading ? (
                        <div className="h-8 w-16 animate-pulse rounded bg-muted mt-1" />
                    ) : (
                        <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
                    )}
                    {change && !isLoading && (
                        <div className="flex items-center gap-1 mt-1">
                            {positive ? (
                                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                                <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                            )}
                            <span className={`text-xs font-medium ${positive ? 'text-emerald-500' : 'text-red-500'}`}>
                                {change}
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${color}20` }}
                >
                    <Icon className="h-6 w-6" style={{ color }} />
                </div>
            </div>
        </div>
    );
}

export default function DispatcherDashboard({ stats = defaultStats, recentOrders = [], auth }: Props) {
    const user = auth?.user || { name: 'Dispatcher' };
    const [isLoading, setIsLoading] = useState(false);
    const [localStats, setLocalStats] = useState(stats || defaultStats);
    const [localRecentOrders, setLocalRecentOrders] = useState(recentOrders || []);

    // ✅ Update local states when props change
    useEffect(() => {
        if (stats) {
            setLocalStats(stats);
        }

        if (recentOrders) {
            setLocalRecentOrders(recentOrders);
        }
    }, [stats, recentOrders]);

    const refreshData = () => {
        setIsLoading(true);
        router.reload({
            only: ['stats', 'recentOrders'],
            onSuccess: (page) => {
                // ✅ Update data from response
                if (page.props.stats) {
                    setLocalStats(page.props.stats as Stats);
                }

                if (page.props.recentOrders) {
                    setLocalRecentOrders(page.props.recentOrders as RecentOrder[]);
                }

                setIsLoading(false);
            },
            onFinish: () => setIsLoading(false),
        });
    };

    // ✅ Auto-refresh every 30 seconds for live updates
    useEffect(() => {
        const interval = setInterval(() => {
            refreshData();
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Head title="Dispatcher Dashboard" />
            <div className="flex flex-col gap-6 p-6 max-w-full">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Dispatcher / <span className="font-medium text-foreground">Dashboard</span>
                        </p>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                            Dispatcher Dashboard
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage and track all orders in real-time
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {isLoading && (
                                <span className="text-[#00AEEF] animate-pulse">🔄 Updating...</span>
                            )}
                            <span>Last updated: {new Date().toLocaleTimeString()}</span>
                        </div>
                        <button
                            onClick={refreshData}
                            disabled={isLoading}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <div className="hidden sm:flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold bg-[#00AEEF]/10 text-[#00AEEF]">
                            <span className="h-2 w-2 rounded-full bg-[#00AEEF] animate-pulse" />
                            Welcome, {user.name?.split(' ')[0] || 'Dispatcher'}
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        title="Total Orders"
                        value={localStats.totalOrders || 0}
                        icon={ClipboardList}
                        color="#3b82f6"
                        isLoading={isLoading}
                    />
                    <StatCard
                        title="Pending"
                        value={localStats.pendingOrders || 0}
                        icon={Clock}
                        change="Awaiting dispatch"
                        positive={false}
                        color="#d97706"
                        isLoading={isLoading}
                    />
                    <StatCard
                        title="In Transit"
                        value={localStats.inTransitOrders || 0}
                        icon={Truck}
                        color="#2563eb"
                        isLoading={isLoading}
                    />
                    <StatCard
                        title="Delivered"
                        value={localStats.deliveredOrders || 0}
                        icon={CheckCircle}
                        change={`${localStats.todayDeliveries || 0} today`}
                        positive={true}
                        color="#059669"
                        isLoading={isLoading}
                    />
                </div>

                {/* Driver Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatCard
                        title="Total Drivers"
                        value={localStats.totalDrivers || 0}
                        icon={Users}
                        color="#8b5cf6"
                        isLoading={isLoading}
                    />
                    <StatCard
                        title="Available"
                        value={localStats.availableDrivers || 0}
                        icon={UserCog}
                        change={`${localStats.availableDrivers || 0} ready`}
                        positive={true}
                        color="#22c55e"
                        isLoading={isLoading}
                    />
                    <StatCard
                        title="Busy"
                        value={localStats.busyDrivers || 0}
                        icon={Truck}
                        change={`${localStats.busyDrivers || 0} on route`}
                        positive={false}
                        color="#ef4444"
                        isLoading={isLoading}
                    />
                </div>

                {/* Recent Orders Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                        <div>
                            <h2 className="text-base font-bold text-foreground">Recent Orders</h2>
                            <p className="text-xs text-muted-foreground">
                                Latest orders requiring attention
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={refreshData}
                                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium border border-border hover:bg-muted transition-colors"
                            >
                                <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <a
                                href="/dispatch/bookings"
                                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                                style={{ background: '#00AEEF' }}
                            >
                                View All
                                <ArrowUpRight className="h-3 w-3" />
                            </a>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order Ref</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pickup</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivery</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Driver</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {!localRecentOrders || localRecentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Truck className="h-12 w-12 text-muted-foreground/30" />
                                                <p className="font-medium">No orders found</p>
                                                <p className="text-xs">Orders will appear here once created</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    localRecentOrders.map((order, idx) => (
                                        <tr
                                            key={order.id}
                                            className="border-b border-border hover:bg-muted/20 transition-colors cursor-pointer"
                                            onClick={() => router.get(`/dispatch/bookings/${order.id}`)}
                                        >
                                            <td className="px-5 py-3.5 text-sm text-muted-foreground">
                                                {String(idx + 1).padStart(2, '0')}
                                            </td>
                                            <td className="px-5 py-3.5 text-sm font-semibold text-[#00AEEF]">
                                                {order.reference || 'N/A'}
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-foreground">
                                                {order.customer_name || 'Unknown'}
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-green-500" />
                                                    {order.pickup_city && order.pickup_state 
                                                        ? `${order.pickup_city}, ${order.pickup_state}`
                                                        : 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-blue-500" />
                                                    {order.delivery_city && order.delivery_state
                                                        ? `${order.delivery_city}, ${order.delivery_state}`
                                                        : 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-foreground">
                                                {order.driver_name || 'Unassigned'}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.get(`/dispatch/bookings/${order.id}`);
                                                    }}
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <a
                        href="/dispatch/board"
                        className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-blue-100 p-3">
                            <ClipboardList className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="font-semibold">Dispatch Board</p>
                            <p className="text-sm text-muted-foreground">Manage active orders</p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </a>
                    <a
                        href="/dispatch/carriers"
                        className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-green-100 p-3">
                            <UserCog className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <p className="font-semibold">Manage Carriers</p>
                            <p className="text-sm text-muted-foreground">View and assign carriers</p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </a>
                    <a
                        href="/dispatch/bookings"
                        className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-purple-100 p-3">
                            <Truck className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <p className="font-semibold">All Bookings</p>
                            <p className="text-sm text-muted-foreground">View complete booking history</p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </a>
                </div>
            </div>
        </>
    );
}