import { Head, Link, router } from '@inertiajs/react';
import {
    ClipboardList,
    Search,
    Filter,
    X,
    Eye,
    Truck,
    MapPin,
    User,
    Calendar,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    RefreshCw,
    UserPlus,
    Clock,
    CheckCircle,
    AlertCircle,
    Package,
} from 'lucide-react';
import { useState } from 'react';

type Booking = {
    id: number;
    reference: string;
    customer_name: string;
    pickup: string;
    delivery: string;
    vehicle: string;
    truck_type: string;
    carrier: {
        id: number;
        company_name: string;
        mc_number: string;
    } | null;
    dispatch_status: string;
    estimated_pickup: string | null;
    estimated_delivery: string | null;
    created_at: string;
};

type Props = {
    bookings: {
        data: Booking[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
    carriers: { id: number; company_name: string; mc_number: string }[];
    statuses: Record<string, string>;
};

const statusStyles: Record<string, { bg: string; color: string; icon: any }> = {
    'waiting_for_dispatch': { bg: '#fef3c7', color: '#d97706', icon: Clock },
    'carrier_assigned': { bg: '#dbeafe', color: '#2563eb', icon: UserPlus },
    'picked_up': { bg: '#e0f2fe', color: '#0284c7', icon: Package },
    'in_transit': { bg: '#fef3c7', color: '#d97706', icon: Truck },
    'delivered': { bg: '#d1fae5', color: '#059669', icon: CheckCircle },
    'cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle },
};

function StatusBadge({ status, statuses }: { status: string; statuses: Record<string, string> }) {
    const style = statusStyles[status] || statusStyles['waiting_for_dispatch'];
    const Icon = style.icon;
    const label = statuses[status] || status;
    
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {label}
        </span>
    );
}

export default function DispatchBoard({ bookings, filters, carriers, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [availableCarriers, setAvailableCarriers] = useState([]);
    const [loading, setLoading] = useState(false);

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

    const openAssignModal = async (booking: Booking) => {
        setSelectedBooking(booking);
        setLoading(true);
        
        try {
            const response = await fetch(`/dispatch/carriers/available?trailer_type=${booking.truck_type}`);
            const data = await response.json();
            setAvailableCarriers(data);
        } catch (error) {
            console.error('Error fetching carriers:', error);
        } finally {
            setLoading(false);
        }
        
        setShowAssignModal(true);
    };

    const assignCarrier = (carrierId: number) => {
        if (!selectedBooking) {
return;
}
        
        router.post(`/dispatch/bookings/${selectedBooking.id}/assign-carrier`, {
            carrier_id: carrierId
        }, {
            onSuccess: () => {
                setShowAssignModal(false);
                setSelectedBooking(null);
            }
        });
    };

    const updateStatus = (bookingId: number, status: string) => {
        router.patch(`/dispatch/bookings/${bookingId}/dispatch-status`, {
            dispatch_status: status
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
                            Manage and assign carriers to orders
                        </p>
                    </div>
                    <button
                        onClick={() => router.reload()}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                    >
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </button>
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
                                {Object.entries(statuses).map(([key, label]) => (
                                    <option key={key} value={key}>{label}</option>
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
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Vehicle</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Carrier</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                                            No orders found
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.data.map((booking, idx) => (
                                        <tr key={booking.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {bookings.from + idx}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">
                                                {booking.reference}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {booking.customer_name}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {booking.pickup}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {booking.delivery}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {booking.vehicle}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {booking.carrier ? (
                                                    <span className="font-medium">{booking.carrier.company_name}</span>
                                                ) : (
                                                    <span className="text-muted-foreground">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={booking.dispatch_status} statuses={statuses} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    {booking.dispatch_status === 'waiting_for_dispatch' && (
                                                        <button
                                                            onClick={() => openAssignModal(booking)}
                                                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-50 px-3 text-xs font-semibold text-blue-600 hover:bg-blue-100 transition-colors"
                                                        >
                                                            <UserPlus className="h-3.5 w-3.5" />
                                                            Assign
                                                        </button>
                                                    )}
                                                    {booking.carrier && booking.dispatch_status !== 'delivered' && booking.dispatch_status !== 'cancelled' && (
                                                        <select
                                                            onChange={(e) => updateStatus(booking.id, e.target.value)}
                                                            className="rounded-lg border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                            defaultValue=""
                                                        >
                                                            <option value="">Update Status</option>
                                                            {Object.entries(statuses).map(([key, label]) => (
                                                                <option key={key} value={key}>{label}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                    <Link
                                                        href={`/dispatch/orders/${booking.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                </div>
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
                            Showing <span className="font-medium text-foreground">{bookings.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{bookings.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{bookings.total}</span> entries
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: bookings.current_page === 1 },
                                { icon: ChevronLeft, page: bookings.current_page - 1, disabled: bookings.current_page === 1 },
                                { icon: ChevronRight, page: bookings.current_page + 1, disabled: bookings.current_page === bookings.last_page },
                                { icon: ChevronsRight, page: bookings.last_page, disabled: bookings.current_page === bookings.last_page },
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

                {/* Assign Carrier Modal */}
                {showAssignModal && selectedBooking && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                        <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-black p-6 shadow-2xl border border-gray-800">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-white">Assign Carrier</h2>
                                    <p className="text-sm text-gray-400">Order: {selectedBooking.reference}</p>
                                </div>
                                <button
                                    onClick={() => setShowAssignModal(false)}
                                    className="rounded-lg p-1.5 hover:bg-gray-800 transition-colors"
                                >
                                    <X className="h-5 w-5 text-gray-400 hover:text-white" />
                                </button>
                            </div>

                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00AEEF] border-t-transparent" />
                                </div>
                            ) : availableCarriers.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-400">No available carriers found</p>
                                    <Link href="/dispatch/carriers" className="text-[#00AEEF] hover:underline mt-2 inline-block">
                                        Add a carrier first
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {availableCarriers.map((carrier: any) => (
                                        <div
                                            key={carrier.id}
                                            className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-900 p-4 hover:bg-gray-800 transition-colors"
                                        >
                                            <div>
                                                <p className="font-medium text-white">{carrier.company_name}</p>
                                                <p className="text-sm text-gray-400">MC: {carrier.mc_number}</p>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                                    <span>📍 {carrier.current_location || carrier.city}, {carrier.state}</span>
                                                    <span>⭐ {carrier.rating || 'N/A'}</span>
                                                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                                                        {carrier.available_capacity || 0} capacity
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => assignCarrier(carrier.id)}
                                                className="rounded-lg px-4 py-2 text-sm font-semibold text-white bg-[#00AEEF] hover:opacity-90 transition-opacity"
                                            >
                                                Assign
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}