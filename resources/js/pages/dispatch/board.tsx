import { Head, Link, router } from '@inertiajs/react';
import {
    ClipboardList,
    Search,
    Filter,
    X,
    Eye,
    CheckCircle,
    Clock,
    AlertCircle,
    Truck,
    MapPin,
    User,
    Calendar,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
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
    scheduled_at: string | null;
};

type Props = {
    orders: {
        data: Order[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
};

const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
    'Pending': { bg: '#fef3c7', color: '#d97706', label: 'Pending' },
    'In Transit': { bg: '#dbeafe', color: '#2563eb', label: 'In Transit' },
    'Delivered': { bg: '#d1fae5', color: '#059669', label: 'Delivered' },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
    'Confirmed': { bg: '#eff6ff', color: '#3b82f6', label: 'Confirmed' },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['Pending'];

    return (
        <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

export default function DispatchBoard({ orders, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');

    const applyFilter = (params: object) => {
        router.get('/dispatch/board', {
            search,
            per_page: perPage,
            status: statusFilter,
            ...params
        }, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Dispatch Board" />
            <div className="flex flex-col gap-5 p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Dispatcher / <span className="font-medium text-foreground">Dispatch Board</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Dispatch Board</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage and track all orders
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <div className="flex flex-col gap-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                        <div className="relative">
                            <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
 setStatusFilter(e.target.value); applyFilter({ status: e.target.value, page: 1 }); 
}}
                                className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                            >
                                <option value="">All Status</option>
                                {Object.keys(statusStyles).map(s => (
                                    <option key={s} value={s}>{statusStyles[s].label}</option>
                                ))}
                            </select>
                            <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            setStatusFilter('');
                            setSearch('');
                            applyFilter({ status: '', search: '', page: 1 });
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select
                                value={perPage}
                                onChange={e => {
 const v = Number(e.target.value); setPerPage(v); applyFilter({ per_page: v, page: 1 }); 
}}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search orders..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order Ref</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pickup</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivery</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Driver</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Created</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.data?.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                                            No orders found
                                        </td>
                                    </tr>
                                ) : (
                                    orders.data?.map((order, idx) => (
                                        <tr key={order.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {orders.from + idx}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">
                                                {order.reference}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {order.customer_name}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-green-500" />
                                                    {order.pickup_city}, {order.pickup_state}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-blue-500" />
                                                    {order.delivery_city}, {order.delivery_state}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {order.driver_name || 'Unassigned'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <Link
                                                    href={`/dispatch/orders/${order.id}`}
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{orders.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{orders.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{orders.total ?? 0}</span> entries
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: orders.current_page === 1 },
                                { icon: ChevronLeft, page: (orders.current_page || 1) - 1, disabled: orders.current_page === 1 },
                                { icon: ChevronRight, page: (orders.current_page || 1) + 1, disabled: orders.current_page === orders.last_page },
                                { icon: ChevronsRight, page: orders.last_page || 1, disabled: orders.current_page === orders.last_page },
                            ].map(({ icon: Icon, page, disabled }, i) => (
                                <button
                                    key={i}
                                    disabled={disabled}
                                    onClick={() => applyFilter({ page })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}