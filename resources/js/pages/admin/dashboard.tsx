// resources/js/Pages/admin/dashboard.tsx
import { Head, router } from '@inertiajs/react';
import {
    Users,
    Truck,
    ClipboardList,
    DollarSign,
    TrendingUp,
    TrendingDown,
    RefreshCw,
    UserCheck,
    Clock,
    CheckCircle,
    AlertCircle,
    ArrowUpRight,
    Settings,
    TrendingUp as ProfitIcon,
    Sparkles,
} from 'lucide-react';
import { useState, useEffect, JSX } from 'react';

type AdminStats = {
    totalUsers: number;
    totalCustomers: number;
    totalBookings: number;
    totalRevenue: number;
    totalCarriers: number;
    pendingBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    newUsersThisMonth: number;
    newCustomersThisWeek: number;
    revenueThisMonth: number;
    revenueGrowth: number;
    totalSalesAmount: number;
    totalDispatcherAmount: number;
};

type RecentActivity = {
    id: number;
    type: 'booking' | 'user' | 'customer' | 'payment' | 'carrier';
    message: string;
    user: string;
    created_at: string;
    url?: string;
};

type Props = {
    stats: AdminStats;
    recentActivity: RecentActivity[];
    auth?: { user: any };
};

const defaultStats: AdminStats = {
    totalUsers: 0,
    totalCustomers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalCarriers: 0,
    pendingBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    newUsersThisMonth: 0,
    newCustomersThisWeek: 0,
    revenueThisMonth: 0,
    revenueGrowth: 0,
    totalSalesAmount: 0,
    totalDispatcherAmount: 0,
};

/* ---------- Animated number ---------- */
function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        let frame: number;
        const duration = 800;
        const start = performance.now();

        const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.floor(eased * value));
            if (progress < 1) frame = requestAnimationFrame(step);
        };

        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [value]);

    return <>{prefix}{display.toLocaleString()}</>;
}

/* ---------- Gradient Stat Card ---------- */
function StatCard({
    title,
    value,
    icon: Icon,
    gradient,
    glow,
    subtitle,
    trend,
    prefix = '',
}: {
    title: string;
    value: number;
    icon: any;
    gradient: string;
    glow: string;
    subtitle?: string;
    trend?: { value: string; positive: boolean };
    prefix?: string;
}) {
    return (
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            {/* soft glow blob */}
            <div
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
                style={{ background: glow }}
            />
            <div className="relative flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
                        <AnimatedNumber value={value} prefix={prefix} />
                    </p>
                    {subtitle && (
                        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
                    )}
                    {trend && (
                        <div className="mt-2 flex items-center gap-1">
                            {trend.positive ? (
                                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                                <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                            )}
                            <span
                                className={`text-xs font-semibold ${
                                    trend.positive ? 'text-emerald-500' : 'text-red-500'
                                }`}
                            >
                                {trend.value}
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                    style={{ background: gradient }}
                >
                    <Icon className="h-7 w-7 text-white" />
                </div>
            </div>
        </div>
    );
}

/* ---------- Mini stat pill (2nd row) ---------- */
function MiniStat({
    title,
    value,
    icon: Icon,
    color,
}: {
    title: string;
    value: number;
    icon: any;
    color: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md">
            <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${color}18` }}
            >
                <Icon className="h-5 w-5" style={{ color }} />
            </div>
            <div>
                <p className="text-lg font-bold text-foreground leading-none">
                    <AnimatedNumber value={value} />
                </p>
                <p className="text-xs text-muted-foreground mt-1">{title}</p>
            </div>
        </div>
    );
}

function ActivityIcon({ type }: { type: string }) {
    const icons: Record<string, JSX.Element> = {
        booking: <ClipboardList className="h-4 w-4 text-blue-500" />,
        user: <Users className="h-4 w-4 text-purple-500" />,
        customer: <UserCheck className="h-4 w-4 text-green-500" />,
        payment: <DollarSign className="h-4 w-4 text-emerald-500" />,
        carrier: <Truck className="h-4 w-4 text-orange-500" />,
    };
    return icons[type] || <ClipboardList className="h-4 w-4 text-gray-500" />;
}

const quickActions = [
    { key: 'users', href: '/admin/users', label: 'Users', icon: Users, color: '#8b5cf6' },
    { key: 'customers', href: '/admin/customers', label: 'Customers', icon: UserCheck, color: '#22c55e' },
    { key: 'bookings', href: '/admin/bookings', label: 'Bookings', icon: ClipboardList, color: '#3b82f6' },
    { key: 'carriers', href: '/admin/carriers', label: 'Carriers', icon: Truck, color: '#f97316' },
    { key: 'payments', href: '/admin/payments', label: 'Payments', icon: DollarSign, color: '#10b981' },
    { key: 'settings', href: '/admin/settings', label: 'Settings', icon: Settings, color: '#64748b' },
];

export default function AdminDashboard({ stats = defaultStats, recentActivity = [], auth }: Props) {
    const [isLoading, setIsLoading] = useState(false);
    const [now, setNow] = useState(new Date());

    const refreshData = () => {
        setIsLoading(true);
        router.reload({
            only: ['stats', 'recentActivity'],
            onFinish: () => setIsLoading(false),
        });
    };

    useEffect(() => {
        const refreshInterval = setInterval(refreshData, 60000);
        const clockInterval = setInterval(() => setNow(new Date()), 1000);
        return () => {
            clearInterval(refreshInterval);
            clearInterval(clockInterval);
        };
    }, []);

    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="flex flex-col gap-6 p-6 max-w-full">
                {/* Header */}
                <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#00AEEF]/10 via-card to-card p-6">
                    <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#00AEEF]/10 blur-3xl" />
                    <div className="relative flex items-start justify-between flex-wrap gap-4">
                        <div>
                            <p className="mb-1 text-xs text-muted-foreground">
                                Home / Admin / <span className="font-medium text-foreground">Dashboard</span>
                            </p>
                            <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-foreground">
                                Welcome back{auth?.user?.name ? `, ${auth.user.name.split(' ')[0]}` : ''}
                                <Sparkles className="h-6 w-6 text-[#00AEEF]" />
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Complete overview of your CRM system
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground">
                                {now.toLocaleTimeString()}
                            </span>
                            <button
                                onClick={refreshData}
                                disabled={isLoading}
                                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
                            >
                                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <div className="hidden items-center gap-2 rounded-xl bg-[#00AEEF]/10 px-4 py-2 text-sm font-semibold text-[#00AEEF] sm:flex">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-[#00AEEF]" />
                                Admin
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Stats Grid — gradient cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <StatCard
                        title="Total Users"
                        value={stats.totalUsers}
                        icon={Users}
                        gradient="linear-gradient(135deg,#8b5cf6,#6d28d9)"
                        glow="#8b5cf6"
                        subtitle={`+${stats.newUsersThisMonth} this month`}
                    />
                    <StatCard
                        title="Total Customers"
                        value={stats.totalCustomers}
                        icon={UserCheck}
                        gradient="linear-gradient(135deg,#22c55e,#15803d)"
                        glow="#22c55e"
                        subtitle={`+${stats.newCustomersThisWeek} this week`}
                    />
                    <StatCard
                        title="Total Bookings"
                        value={stats.totalBookings}
                        icon={ClipboardList}
                        gradient="linear-gradient(135deg,#3b82f6,#1d4ed8)"
                        glow="#3b82f6"
                        subtitle={`${stats.pendingBookings} pending`}
                    />
                    <StatCard
                        title="Revenue (Profit)"
                        value={stats.totalRevenue}
                        icon={ProfitIcon}
                        gradient="linear-gradient(135deg,#10b981,#047857)"
                        glow="#10b981"
                        subtitle={`$${stats.revenueThisMonth.toLocaleString()} this month`}
                        trend={{
                            value: `${stats.revenueGrowth}% from last month`,
                            positive: stats.revenueGrowth > 0,
                        }}
                        prefix="$"
                    />
                </div>

                {/* Secondary Stats — compact pills */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <MiniStat title="Total Carriers" value={stats.totalCarriers} icon={Truck} color="#f97316" />
                    <MiniStat title="Pending Bookings" value={stats.pendingBookings} icon={Clock} color="#d97706" />
                    <MiniStat title="Completed" value={stats.completedBookings} icon={CheckCircle} color="#059669" />
                    <MiniStat title="Cancelled" value={stats.cancelledBookings} icon={AlertCircle} color="#dc2626" />
                </div>

                {/* Quick Actions - ✅ FIXED */}
                <div>
                    <h2 className="mb-3 text-sm font-bold text-foreground">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                        {quickActions.map((action) => (
                            <a
                                key={action.key}
                                href={action.href}
                                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                            >
                                <div
                                    className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                                    style={{ backgroundColor: `${action.color}18` }}
                                >
                                    <action.icon className="h-5 w-5" style={{ color: action.color }} />
                                </div>
                                <p className="mt-2 text-xs font-semibold text-foreground">{action.label}</p>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <div>
                            <h2 className="text-base font-bold text-foreground">Recent Activity</h2>
                            <p className="text-xs text-muted-foreground">
                                Latest actions across the system
                            </p>
                        </div>
                        <button
                            onClick={refreshData}
                            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                        >
                            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>

                    <div className="divide-y divide-border">
                        {recentActivity.length === 0 ? (
                            <div className="py-10 text-center text-sm text-muted-foreground">
                                No recent activity
                            </div>
                        ) : (
                            recentActivity.map((activity, index) => (
                                <div
                                    key={`activity-${activity.id || index}`}
                                    className="group flex cursor-pointer items-center gap-4 px-6 py-3 transition-colors hover:bg-muted/40"
                                    onClick={() => activity.url && router.get(activity.url)}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 transition-transform group-hover:scale-105">
                                        <ActivityIcon type={activity.type} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm text-foreground">{activity.message}</p>
                                        <div className="mt-0.5 flex items-center gap-3">
                                            <span className="text-xs text-muted-foreground">{activity.user}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(activity.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                    {activity.url && (
                                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}   