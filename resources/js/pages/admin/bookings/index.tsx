// resources/js/Pages/admin/bookings/index.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    ClipboardList,
    Search,
    Filter,
    X,
    Eye,
    Edit,
    Trash2,
    Plus,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    RefreshCw,
    Clock,
    CheckCircle,
    AlertCircle,
    Truck,
    DollarSign,
    Calendar,
    User,
    MapPin,
    Building,
    FileText,
    MoreHorizontal,
    Users,
    Package,
    Car,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Booking = {
    id: number;
    reference: string;
    customer: { id: number; name: string; phone: string; email: string } | null;
    booked_by: { id: number; name: string } | null;
    approved_by: { id: number; name: string } | null;
    carrier: { id: number; company_name: string } | null;
    pickup_address: { city: string; state: string; address: string } | null;
    delivery_address: { city: string; state: string; address: string } | null;
    vehicles: Array<{
        id: number;
        brand: string;
        model: string;
        make_year: string;
        vin: string;
        color: string;
    }>;
    truck_type: string;
    sales_amount: number;
    dispatcher_amount: number;
    driver_amount: number;
    request_status: string;
    dispatch_status: string;
    deal_status: string;
    payment_mode: string;
    is_auction: boolean;
    created_at: string;
    updated_at: string;
    carrier_name: string | null;
};

type Stats = {
    total: number;
    pending: number;
    approved: number;
    completed: number;
    cancelled: number;
    totalRevenue: number;
    totalSales: number;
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
    stats: Stats;
    statuses: string[];
    dealStatuses: string[];
    paymentModes: string[];
};

// ✅ Normalizes any status string
function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

// ✅ Function to normalize dispatch status
function normalizeDispatchStatus(status: string): string {
    if (!status) return 'pending';
    const lower = status.toLowerCase();
    
    const mapping: Record<string, string> = {
        'pending': 'pending',
        'listed': 'listed',
        'dispatched': 'dispatched',
        'assigned': 'dispatched',
        'in_transit': 'dispatched',
        'in transit': 'dispatched',
        'picked_up': 'picked_up',
        'picked up': 'picked_up',
        'pickedup': 'picked_up',
        'delivered': 'delivered',
        'completed': 'delivered',
        'cancelled': 'cancelled',
    };
    
    return mapping[lower] || lower;
}

// ✅ Function to map dispatch_status to display status (for admin panel)
function mapDispatchToDisplayStatus(dispatchStatus: string): string {
    if (!dispatchStatus) return 'Pending';
    
    const normalized = normalizeDispatchStatus(dispatchStatus);
    
    const mapping: Record<string, string> = {
        'listed': 'In Progress',
        'dispatched': 'In Progress',
        'picked_up': 'In Progress',
        'delivered': 'Completed',
        'cancelled': 'Cancelled',
        'pending': 'Pending',
    };
    
    return mapping[normalized] || 'Pending';
}

// ✅ StatusBadge with display mapping
function StatusBadge({ status, dispatchStatus }: { status: string; dispatchStatus?: string }) {
    // If dispatchStatus is provided, use mapped display status
    const displayStatus = dispatchStatus 
        ? mapDispatchToDisplayStatus(dispatchStatus)
        : status;

    const styles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
        'pending': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Pending' },
        'approved': { bg: '#eff6ff', color: '#3b82f6', icon: CheckCircle, label: 'Approved' },
        'rejected': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Rejected' },
        'in progress': { bg: '#dbeafe', color: '#2563eb', icon: Truck, label: 'In Progress' },
        'in transit': { bg: '#dbeafe', color: '#2563eb', icon: Truck, label: 'In Transit' },
        'completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
        'delivered': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Delivered' },
        'cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
        'canceled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
    };

    const key = normalizeStatus(displayStatus);
    const style = styles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        icon: AlertCircle,
        label: displayStatus && displayStatus.trim().length > 0 ? displayStatus : 'Unknown',
    };
    const Icon = style.icon;

    return (
        <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

// ✅ Dispatch Status Badge
function DispatchStatusBadge({ status }: { status: string }) {
    const styles: Record<string, { bg: string; color: string; label: string }> = {
        'pending': { bg: '#fef3c7', color: '#d97706', label: 'Pending' },
        'listed': { bg: '#e0f2fe', color: '#0284c7', label: 'Listed' },
        'dispatched': { bg: '#dbeafe', color: '#2563eb', label: 'Dispatched' },
        'assigned': { bg: '#dbeafe', color: '#2563eb', label: 'Carrier Assigned' },
        'picked_up': { bg: '#e0f2fe', color: '#0284c7', label: 'Picked Up' },
        'picked up': { bg: '#e0f2fe', color: '#0284c7', label: 'Picked Up' },
        'in transit': { bg: '#dbeafe', color: '#2563eb', label: 'In Transit' },
        'delivered': { bg: '#d1fae5', color: '#059669', label: 'Delivered' },
        'completed': { bg: '#d1fae5', color: '#059669', label: 'Completed' },
        'cancelled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
        'canceled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
        'on hold': { bg: '#fee2e2', color: '#b91c1c', label: 'On Hold' },
    };

    const key = normalizeStatus(status);
    const style = styles[key] ?? {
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

function StatCard({ title, value, icon: Icon, color, subtitle }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    subtitle?: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium text-muted-foreground">{title}</p>
                    <p className="text-xl font-bold text-foreground mt-1">{value}</p>
                    {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
                </div>
                <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${color}20` }}
                >
                    <Icon className="h-5 w-5" style={{ color }} />
                </div>
            </div>
        </div>
    );
}

function FilterSelect({
    label,
    options,
    value,
    onChange,
    placeholder = "All",
}: {
    label: string;
    options: string[];
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="flex flex-col gap-1 min-w-[140px]">
            <label className="text-xs font-medium text-muted-foreground">{label}</label>
            <div className="relative">
                <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                >
                    <option value="">{placeholder}</option>
                    {options.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt}
                        </option>
                    ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

function VehicleDisplay({ vehicles }: { vehicles: Booking['vehicles'] }) {
    if (!vehicles || vehicles.length === 0) {
        return <span className="text-sm text-muted-foreground">N/A</span>;
    }

    const displayVehicles = vehicles.slice(0, 2);
    const remaining = vehicles.length - 2;

    return (
        <div className="flex flex-col gap-0.5">
            {displayVehicles.map((vehicle, index) => (
                <div key={index} className="text-sm text-foreground flex items-center gap-1">
                    <Car className="h-3 w-3 text-muted-foreground" />
                    {vehicle.make_year} {vehicle.brand} {vehicle.model}
                </div>
            ))}
            {remaining > 0 && (
                <span className="text-xs text-muted-foreground">+{remaining} more</span>
            )}
        </div>
    );
}

export default function AdminBookingsIndex({ bookings, filters, stats, statuses, dealStatuses, paymentModes }: Props) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters?.status ?? '');
    const [dealStatusFilter, setDealStatusFilter] = useState(filters?.deal_status ?? '');
    const [paymentModeFilter, setPaymentModeFilter] = useState(filters?.payment_mode ?? '');
    const [selectedBookings, setSelectedBookings] = useState<number[]>([]);
    const [selectAll, setSelectAll] = useState(false);

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            deal_status: dealStatusFilter || undefined,
            payment_mode: paymentModeFilter || undefined,
            ...params,
        };

        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/admin/bookings', queryParams, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setDealStatusFilter('');
        setPaymentModeFilter('');
        setSearch('');
        router.get('/admin/bookings', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number, reference: string) => {
        if (confirm(`Are you sure you want to delete booking "${reference}"?`)) {
            router.delete(`/admin/bookings/${id}`);
        }
    };

    const handleBulkDelete = () => {
        if (selectedBookings.length === 0) {
            return;
        }

        if (confirm(`Delete ${selectedBookings.length} selected bookings?`)) {
            router.post('/admin/bookings/bulk-delete', { ids: selectedBookings });
        }
    };

    useEffect(() => {
        if (selectAll) {
            setSelectedBookings(bookings.data.map((b) => b.id));
        } else {
            setSelectedBookings([]);
        }
    }, [selectAll]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
        }).format(amount || 0);
    };

    return (
        <>
            <Head title="Bookings Management" />
            <div className="flex flex-col gap-5 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Bookings</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <ClipboardList className="h-6 w-6 text-[#00AEEF]" />
                            Bookings
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all bookings across the system
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {selectedBookings.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                Delete Selected ({selectedBookings.length})
                            </button>
                        )}
                        <button
                            onClick={() => router.reload()}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                        title="Total Bookings"
                        value={stats.total}
                        icon={ClipboardList}
                        color="#3b82f6"
                    />
                    <StatCard
                        title="Pending"
                        value={stats.pending}
                        icon={Clock}
                        color="#d97706"
                    />
                    <StatCard
                        title="Completed"
                        value={stats.completed}
                        icon={CheckCircle}
                        color="#059669"
                        subtitle={`${stats.cancelled} cancelled`}
                    />
                    <StatCard
                        title="Revenue"
                        value={formatCurrency(stats.totalRevenue)}
                        icon={DollarSign}
                        color="#10b981"
                        subtitle={`Sales: ${formatCurrency(stats.totalSales)}`}
                    />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect
                        label="Status"
                        options={statuses}
                        value={statusFilter}
                        onChange={(v) => {
                            setStatusFilter(v); 
                            applyFilter({ status: v, page: 1 }); 
                        }}
                    />
                    <FilterSelect
                        label="Deal Status"
                        options={dealStatuses}
                        value={dealStatusFilter}
                        onChange={(v) => {
                            setDealStatusFilter(v); 
                            applyFilter({ deal_status: v, page: 1 }); 
                        }}
                    />
                    <FilterSelect
                        label="Payment Mode"
                        options={paymentModes}
                        value={paymentModeFilter}
                        onChange={(v) => {
                            setPaymentModeFilter(v); 
                            applyFilter({ payment_mode: v, page: 1 }); 
                        }}
                    />
                    <button
                        onClick={clearFilters}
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
                                onChange={(e) => {
                                    const v = Number(e.target.value);
                                    setPerPage(v);
                                    applyFilter({ per_page: v, page: 1 });
                                }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map((n) => (
                                    <option key={n}>{n}</option>
                                ))}
                            </select>
                            <span>entries per page</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search by reference or customer..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-64"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selectAll}
                                            onChange={(e) => setSelectAll(e.target.checked)}
                                            className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF]"
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order ID</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agent</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pickup</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivery</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Vehicle</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Carrier</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dispatch</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={12} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-3">
                                                <ClipboardList className="h-12 w-12 text-muted-foreground/30" />
                                                <p className="text-lg font-medium">No bookings found</p>
                                                <p className="text-sm">Try adjusting your filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.data.map((booking) => {
                                        // ✅ Calculate display status based on dispatch_status
                                        const displayStatus = mapDispatchToDisplayStatus(booking.dispatch_status);
                                        
                                        return (
                                            <tr key={booking.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                                <td className="px-4 py-3.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedBookings.includes(booking.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedBookings([...selectedBookings, booking.id]);
                                                            } else {
                                                                setSelectedBookings(selectedBookings.filter((id) => id !== booking.id));
                                                            }
                                                        }}
                                                        className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF]"
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">
                                                    {booking.reference}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-100 text-purple-600 text-xs font-semibold">
                                                            {booking.booked_by?.name?.charAt(0) || '?'}
                                                        </div>
                                                        <span className="text-sm text-foreground">
                                                            {booking.booked_by?.name || 'N/A'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00AEEF]/10 text-[#00AEEF] text-xs font-semibold">
                                                            {booking.customer?.name?.charAt(0) || '?'}
                                                        </div>
                                                        <span className="text-sm font-medium text-foreground">
                                                            {booking.customer?.name || 'N/A'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {booking.pickup_address ? (
                                                        <div className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3 text-green-500" />
                                                            {booking.pickup_address.city}, {booking.pickup_address.state}
                                                        </div>
                                                    ) : 'N/A'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {booking.delivery_address ? (
                                                        <div className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3 text-blue-500" />
                                                            {booking.delivery_address.city}, {booking.delivery_address.state}
                                                        </div>
                                                    ) : 'N/A'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <VehicleDisplay vehicles={booking.vehicles} />
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-foreground">
                                                    {booking.carrier?.company_name || booking.carrier_name || 'Unassigned'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-foreground whitespace-nowrap">
                                                    {formatCurrency(booking.sales_amount)}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {/* ✅ Pass both status and dispatchStatus for mapping */}
                                                    <StatusBadge 
                                                        status={booking.request_status} 
                                                        dispatchStatus={booking.dispatch_status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <DispatchStatusBadge status={booking.dispatch_status} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Link
                                                        href={`/admin/bookings/${booking.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-[#00AEEF] transition-colors"
                                                        title="View Booking"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {bookings.total > 0 && (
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
                    )}
                </div>
            </div>
        </>
    );
}