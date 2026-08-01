import { Head, router } from '@inertiajs/react';
import {
    DollarSign,
    ClipboardList,
    Ship,
    Phone,
    TrendingUp,
    Award,
    Calendar,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';

type AgentPerformance = {
    id: number;
    name: string;
    avatar: string;
    uship_leads: number;
    total_orders: number;
    uship_orders: number;
    cold_outreach_orders: number;
    total_sales: number;
    total_profit: number;
};

type UshipAgentPerformance = {
    id: number;
    name: string;
    avatar: string;
    total_leads: number;
    assigned_leads: number;
    completed_leads: number;
    pending_leads: number;
};

type MonthlyTrend = {
    month: string;
    orders: number;
    revenue: number;
    uship_leads: number;
};

type Overview = {
    totalOrders: number;
    totalRevenue: number;
    totalProfit: number;
    totalUshipOrders: number;
    totalColdOutreachOrders: number;
    totalUshipLeads: number;
    totalPaymentsCollected: number;
};

type Props = {
    filters: { month: number; year: number };
    overview: Overview;
    agentPerformance: AgentPerformance[];
    ushipAgentPerformance: UshipAgentPerformance[];
    monthlyTrend: MonthlyTrend[];
};

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function OverviewCard({
    title,
    value,
    icon: Icon,
    gradient,
    prefix = '',
}: {
    title: string;
    value: number;
    icon: any;
    gradient: string;
    prefix?: string;
}) {
    return (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium text-muted-foreground">{title}</p>
                    <p className="mt-1 text-2xl font-extrabold text-foreground">
                        {prefix}{value.toLocaleString()}
                    </p>
                </div>
                <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ background: gradient }}
                >
                    <Icon className="h-5 w-5 text-white" />
                </div>
            </div>
        </div>
    );
}

export default function AdminReports({ filters, overview, agentPerformance, ushipAgentPerformance, monthlyTrend }: Props) {
    const [month, setMonth] = useState(filters.month);
    const [year, setYear] = useState(filters.year);

    const applyFilter = (newMonth: number, newYear: number) => {
        setMonth(newMonth);
        setYear(newYear);
        router.get('/admin/reports', { month: newMonth, year: newYear }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    const topAgent = agentPerformance[0];

    return (
        <>
            <Head title="Reports" />
            <div className="flex flex-col gap-6 p-6 max-w-full">
                {/* Header + Filters */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="mb-0.5 text-xs text-muted-foreground">
                            Home / Admin / <span className="font-medium text-foreground">Reports</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                            Reports & Analytics
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Full CRM performance, agent-wise breakdown
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
    <Calendar className="h-4 w-4 text-muted-foreground" />
    <select
        value={month}
        onChange={(e) => applyFilter(Number(e.target.value), year)}
        className="bg-transparent text-sm font-medium text-foreground outline-none"
        style={{ colorScheme: 'dark' }}
    >
        {MONTHS.map((m, idx) => (
            <option key={m} value={idx + 1} className="bg-white text-black">
                {m}
            </option>
        ))}
    </select>
    <select
        value={year}
        onChange={(e) => applyFilter(month, Number(e.target.value))}
        className="bg-transparent text-sm font-medium text-foreground outline-none"
        style={{ colorScheme: 'dark' }}
    >
        {years.map((y) => (
            <option key={y} value={y} className="bg-white text-black">
                {y}
            </option>
        ))}
    </select>
</div>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <OverviewCard
                        title="Total Orders"
                        value={overview.totalOrders}
                        icon={ClipboardList}
                        gradient="linear-gradient(135deg,#3b82f6,#1d4ed8)"
                    />
                    <OverviewCard
                        title="Total Sales"
                        value={overview.totalRevenue}
                        icon={DollarSign}
                        gradient="linear-gradient(135deg,#10b981,#047857)"
                        prefix="$"
                    />
                    <OverviewCard
                        title="Total Profit"
                        value={overview.totalProfit}
                        icon={TrendingUp}
                        gradient="linear-gradient(135deg,#8b5cf6,#6d28d9)"
                        prefix="$"
                    />
                    <OverviewCard
                        title="Payments Collected"
                        value={overview.totalPaymentsCollected}
                        icon={DollarSign}
                        gradient="linear-gradient(135deg,#06b6d4,#0e7490)"
                        prefix="$"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                    <OverviewCard
                        title="UShip Orders"
                        value={overview.totalUshipOrders}
                        icon={Ship}
                        gradient="linear-gradient(135deg,#00AEEF,#0284c7)"
                    />
                    <OverviewCard
                        title="Cold Outreach Orders"
                        value={overview.totalColdOutreachOrders}
                        icon={Phone}
                        gradient="linear-gradient(135deg,#f97316,#c2410c)"
                    />
                    <OverviewCard
                        title="UShip Leads Received"
                        value={overview.totalUshipLeads}
                        icon={Ship}
                        gradient="linear-gradient(135deg,#0ea5e9,#0369a1)"
                    />
                </div>

                {/* Top Performer Banner */}
                {topAgent && topAgent.total_sales > 0 && (
                    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-amber-50 to-card p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20">
                                <Award className="h-6 w-6 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Top Performer This Month</p>
                                <p className="text-lg font-bold text-foreground">
                                    {topAgent.name} — ${topAgent.total_sales.toLocaleString()} in sales,{' '}
                                    {topAgent.total_orders} orders
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Monthly Trend Chart */}
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="mb-4 text-base font-bold text-foreground">Last 6 Months Trend</h2>
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={monthlyTrend}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                            <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} name="Orders" />
                            <Line yAxisId="left" type="monotone" dataKey="uship_leads" stroke="#00AEEF" strokeWidth={2} name="UShip Leads" />
                            <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="Revenue ($)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Sales Agent Performance Table */}
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-2 border-b border-border px-6 py-4">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <h2 className="text-base font-bold text-foreground">Sales Agent Performance</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/30 text-left text-xs text-muted-foreground">
                                    <th className="px-6 py-3 font-medium">Agent</th>
                                    <th className="px-4 py-3 font-medium text-center">UShip Leads</th>
                                    <th className="px-4 py-3 font-medium text-center">Total Orders</th>
                                    <th className="px-4 py-3 font-medium text-center">UShip Orders</th>
                                    <th className="px-4 py-3 font-medium text-center">Cold Outreach</th>
                                    <th className="px-4 py-3 font-medium text-right">Sales</th>
                                    <th className="px-6 py-3 font-medium text-right">Profit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {agentPerformance.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                            No sales agents found
                                        </td>
                                    </tr>
                                ) : (
                                    agentPerformance.map((agent) => (
                                        <tr key={agent.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <img src={agent.avatar} className="h-8 w-8 rounded-full" alt={agent.name} />
                                                    <span className="font-medium text-foreground">{agent.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#00AEEF]/10 px-2.5 py-1 text-xs font-semibold text-[#00AEEF]">
                                                    {agent.uship_leads}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center font-semibold text-foreground">
                                                {agent.total_orders}
                                            </td>
                                            <td className="px-4 py-3 text-center text-muted-foreground">
                                                {agent.uship_orders}
                                            </td>
                                            <td className="px-4 py-3 text-center text-muted-foreground">
                                                {agent.cold_outreach_orders}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                                                ${agent.total_sales.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-3 text-right font-semibold text-foreground">
                                                ${agent.total_profit.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* UShip Agent Performance Table */}
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-2 border-b border-border px-6 py-4">
                        <Ship className="h-4 w-4 text-muted-foreground" />
                        <h2 className="text-base font-bold text-foreground">UShip Agent Performance</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/30 text-left text-xs text-muted-foreground">
                                    <th className="px-6 py-3 font-medium">Agent</th>
                                    <th className="px-4 py-3 font-medium text-center">Total Leads</th>
                                    <th className="px-4 py-3 font-medium text-center">Assigned</th>
                                    <th className="px-4 py-3 font-medium text-center">Completed</th>
                                    <th className="px-6 py-3 font-medium text-center">Pending</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {ushipAgentPerformance.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                            No UShip agents found
                                        </td>
                                    </tr>
                                ) : (
                                    ushipAgentPerformance.map((agent) => (
                                        <tr key={agent.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <img src={agent.avatar} className="h-8 w-8 rounded-full" alt={agent.name} />
                                                    <span className="font-medium text-foreground">{agent.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center font-semibold text-foreground">
                                                {agent.total_leads}
                                            </td>
                                            <td className="px-4 py-3 text-center text-muted-foreground">
                                                {agent.assigned_leads}
                                            </td>
                                            <td className="px-4 py-3 text-center text-emerald-600 font-medium">
                                                {agent.completed_leads}
                                            </td>
                                            <td className="px-6 py-3 text-center text-amber-600 font-medium">
                                                {agent.pending_leads}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Orders by Source — Bar Chart */}
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="mb-4 text-base font-bold text-foreground">Orders by Source</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart
                            data={[
                                { name: 'UShip', orders: overview.totalUshipOrders },
                                { name: 'Cold Outreach', orders: overview.totalColdOutreachOrders },
                            ]}
                        >
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Bar dataKey="orders" fill="#00AEEF" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </>
    );
}