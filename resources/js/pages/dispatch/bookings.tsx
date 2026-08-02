import { Head, Link, router } from '@inertiajs/react';
import {
    Truck,
    Search,
    Filter,
    X,
    Eye,
    MapPin,
    User,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    RefreshCw,
    Clock,
    CheckCircle,
    AlertCircle,
    Edit,
    UserCog,
    DollarSign,
    Calendar,
    Package,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Booking = {
    id: number;
    reference: string;
    request_status: string;
    dispatch_status: string;
    carrier_name: string | null;
    carrier_id?: number | null;
    sales_amount: number;
    created_at: string;
    updated_at?: string;
    truck_type: string;
    weight?: string;
    distance?: string;
    notes?: string;
    customer_id?: number | null;
    dispatcher_amount?: number;
    driver_amount?: number;
    customer?: { id: number; name: string; phone: string; email: string } | null;
    pickup_address?: { id: number; city: string; state: string; address: string; contact_name: string; phone_primary: string } | null;
    delivery_address?: { id: number; city: string; state: string; address: string; contact_name: string; phone_primary: string } | null;
};

type Props = {
    bookings?: {
        data: Booking[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters?: Record<string, string>;
    statuses?: Record<string, string>;
    carriers?: { id: number; name: string }[];
    totalCount?: number;
    statusCounts?: {
        total: number;
        pending: number;
        confirmed: number;
        in_progress: number;
        completed: number;
        cancelled: number;
    };
};

const defaultBookings = {
    data: [],
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
};

// ✅ Status styles
const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'Pending': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Pending' },
    'Approved': { bg: '#eff6ff', color: '#3b82f6', icon: CheckCircle, label: 'Approved' },
    'Rejected': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Rejected' },
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Truck, label: 'In Progress' },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
};

// ✅ Dispatch status styles - Complete list
const dispatchStatusStyles: Record<string, { bg: string; color: string; label: string }> = {
    'listed': { bg: '#e0f2fe', color: '#0284c7', label: 'Listed' },
    'dispatched': { bg: '#fef3c7', color: '#d97706', label: 'Dispatched' },
    'picked_up': { bg: '#dbeafe', color: '#2563eb', label: 'Picked Up' },
    'delivered': { bg: '#d1fae5', color: '#059669', label: 'Delivered' },
    'cancelled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
    // Legacy values for compatibility
    'pending': { bg: '#fef3c7', color: '#d97706', label: 'Pending' },
    'assigned': { bg: '#dbeafe', color: '#2563eb', label: 'Carrier Assigned' },
    'in_transit': { bg: '#fef3c7', color: '#d97706', label: 'In Transit' },
    'completed': { bg: '#d1fae5', color: '#059669', label: 'Completed' },
};

// ✅ Helper function to normalize dispatch status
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

// ✅ Function to map dispatch_status to request_status
function mapDispatchToRequestStatus(dispatchStatus: string): string {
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

// ✅ StatusBadge - Request status
function StatusBadge({ status }: { status: string }) {
    const safeStatus = status || 'Pending';
    const style = statusStyles[safeStatus] || statusStyles['Pending'];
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

// ✅ DispatchStatusBadge
function DispatchStatusBadge({ status }: { status: string }) {
    const normalizedStatus = normalizeDispatchStatus(status);
    const style = dispatchStatusStyles[normalizedStatus] || dispatchStatusStyles['pending'];

    return (
        <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

function ColHeader({ label, onSort, field, currentField, currentDirection }: { 
    label: string; 
    onSort?: (field: string) => void;
    field?: string;
    currentField?: string;
    currentDirection?: string;
}) {
    const isActive = field === currentField;

    return (
        <th 
            className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            onClick={() => onSort && field && onSort(field)}
        >
            <div className={`flex items-center gap-1 ${onSort ? 'cursor-pointer select-none hover:text-foreground' : ''}`}>
                {label} 
                <ChevronsUpDown className={`h-3 w-3 opacity-50 transition-transform ${isActive ? 'text-[#00AEEF]' : ''}`} />
            </div>
        </th>
    );
}

function FilterSelect({
    label,
    options,
    value,
    onChange,
    placeholder = "All",
    isObjectArray = false
}: {
    label: string;
    options: string[] | { id: number | string; name: string }[];
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    isObjectArray?: boolean;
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
                    {isObjectArray ? (
                        (options as { id: number | string; name: string }[]).map((item) => (
                            <option key={item.id} value={String(item.id)}>
                                {item.name}
                            </option>
                        ))
                    ) : (
                        (options as string[]).map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))
                    )}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

export default function DispatcherBookings({
    bookings = defaultBookings,
    filters = {},
    statuses = {},
    carriers = [],
    totalCount = 0,
    statusCounts,
}: Props) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters?.request_status ?? '');
    const [dispatchStatusFilter, setDispatchStatusFilter] = useState(filters?.dispatch_status ?? '');
    const [carrierFilter, setCarrierFilter] = useState(filters?.carrier_id ?? '');
    const [sortField, setSortField] = useState(filters?.sort_field ?? 'created_at');
    const [sortDirection, setSortDirection] = useState(filters?.sort_direction ?? 'desc');

    // ✅ Calculate stats based on mapped statuses
    const calculateStats = () => {
        const data = bookings?.data || [];
        
        // Count based on mapped status from dispatch_status
        const mappedStatuses = data.map(b => ({
            ...b,
            displayStatus: mapDispatchToRequestStatus(b.dispatch_status)
        }));

        const total = data.length;
        const pending = mappedStatuses.filter(b => b.displayStatus === 'Pending').length;
        const confirmed = mappedStatuses.filter(b => b.displayStatus === 'Approved').length;
        const in_progress = mappedStatuses.filter(b => b.displayStatus === 'In Progress').length;
        const completed = mappedStatuses.filter(b => b.displayStatus === 'Completed').length;
        const cancelled = mappedStatuses.filter(b => b.displayStatus === 'Cancelled').length;

        return { total, pending, confirmed, in_progress, completed, cancelled };
    };

    const stats = statusCounts || calculateStats();

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            request_status: statusFilter || undefined,
            dispatch_status: dispatchStatusFilter || undefined,
            carrier_id: carrierFilter || undefined,
            sort_field: sortField || undefined,
            sort_direction: sortDirection || undefined,
            ...params
        };

        Object.keys(queryParams).forEach(key => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/dispatch/bookings', queryParams, {
            preserveState: true,
            replace: true,
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        const setters: Record<string, (v: string) => void> = {
            request_status: setStatusFilter,
            dispatch_status: setDispatchStatusFilter,
            carrier_id: setCarrierFilter,
        };

        if (setters[key]) {
            setters[key](value);
            applyFilter({ [key]: value || undefined, page: 1 });
        }
    };

    const clearFilters = () => {
        setStatusFilter('');
        setDispatchStatusFilter('');
        setCarrierFilter('');
        setSearch('');
        setSortField('created_at');
        setSortDirection('desc');
        router.get('/dispatch/bookings', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const newDirection = sortField === field && sortDirection === 'desc' ? 'asc' : 'desc';
        setSortField(field);
        setSortDirection(newDirection);
        applyFilter({ sort_field: field, sort_direction: newDirection, page: 1 });
    };

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({ only: ['bookings', 'totalCount'] });
        }, 30000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Head title="Bookings" />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Dispatcher / <span className="font-medium text-foreground">Bookings</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Truck className="h-6 w-6 text-[#00AEEF]" />
                            Bookings
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage and track all bookings {totalCount > 0 && `(${totalCount} total)`}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => router.reload()}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <RefreshCw className="h-4 w-4" /> Refresh
                        </button>
                        <Link
                            href="/dispatch/board"
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Truck className="h-4 w-4" /> Dispatch Board
                        </Link>
                    </div>
                </div>

                {/* Stats Cards - Now showing mapped statuses */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">Total</p>
                        <p className="text-lg font-bold text-foreground">{stats.total}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">Pending</p>
                        <p className="text-lg font-bold text-yellow-600">{stats.pending}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">Approved</p>
                        <p className="text-lg font-bold text-blue-600">{stats.confirmed || 0}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">In Progress</p>
                        <p className="text-lg font-bold text-purple-600">{stats.in_progress || 0}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">Completed</p>
                        <p className="text-lg font-bold text-green-600">{stats.completed}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center hover:shadow-md transition-shadow">
                        <p className="text-xs text-muted-foreground">Cancelled</p>
                        <p className="text-lg font-bold text-red-600">{stats.cancelled}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect
                        label="Booking Status"
                        options={Object.keys(statusStyles)}
                        value={statusFilter}
                        onChange={(v) => handleFilterChange('request_status', v)}
                    />
                    <FilterSelect
                        label="Dispatch Status"
                        options={Object.keys(dispatchStatusStyles)}
                        value={dispatchStatusFilter}
                        onChange={(v) => handleFilterChange('dispatch_status', v)}
                    />
                    <FilterSelect
                        label="Carrier"
                        options={carriers}
                        value={carrierFilter}
                        onChange={(v) => handleFilterChange('carrier_id', v)}
                        placeholder="All Carriers"
                        isObjectArray={true}
                    />
                    <button
                        onClick={clearFilters}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Active Filters Display */}
                {(statusFilter || dispatchStatusFilter || carrierFilter || search) && (
                    <div className="flex flex-wrap items-center gap-2 px-4 py-2 rounded-lg bg-muted/50">
                        <span className="text-xs font-medium text-muted-foreground">Active Filters:</span>
                        {statusFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs">
                                Status: {statusStyles[statusFilter]?.label || statusFilter}
                                <button onClick={() => handleFilterChange('request_status', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {dispatchStatusFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs">
                                Dispatch: {dispatchStatusStyles[dispatchStatusFilter]?.label || dispatchStatusFilter}
                                <button onClick={() => handleFilterChange('dispatch_status', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {carrierFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs">
                                Carrier: {carriers.find(c => String(c.id) === carrierFilter)?.name || carrierFilter}
                                <button onClick={() => handleFilterChange('carrier_id', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {search && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs">
                                Search: {search}
                                <button onClick={() => {
                                    setSearch(''); 
                                    applyFilter({ search: '', page: 1 }); 
                                }} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        <button
                            onClick={clearFilters}
                            className="text-xs text-red-500 hover:text-red-600 ml-2"
                        >
                            Clear All
                        </button>
                    </div>
                )}

                {/* Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select
                                value={perPage}
                                onChange={e => {
                                    const v = Number(e.target.value); 
                                    setPerPage(v); 
                                    applyFilter({ per_page: v, page: 1 }); 
                                }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                            {totalCount > 0 && (
                                <span className="ml-2 text-xs text-muted-foreground">
                                    (Total: {totalCount} bookings)
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search bookings..."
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
                                    <ColHeader 
                                        label="Booking Ref" 
                                        onSort={handleSort} 
                                        field="reference" 
                                        currentField={sortField} 
                                        currentDirection={sortDirection}
                                    />
                                    <ColHeader 
                                        label="Customer" 
                                        onSort={handleSort} 
                                        field="customer_name" 
                                        currentField={sortField} 
                                        currentDirection={sortDirection}
                                    />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pickup</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivery</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Truck Type</th>
                                    <ColHeader 
                                        label="Amount" 
                                        onSort={handleSort} 
                                        field="sales_amount" 
                                        currentField={sortField} 
                                        currentDirection={sortDirection}
                                    />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Carrier</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dispatch</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings?.data?.length === 0 ? (
                                    <tr>
                                        <td colSpan={11} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-3">
                                                <Truck className="h-16 w-16 text-muted-foreground/30" />
                                                <p className="text-lg font-medium">No bookings found</p>
                                                <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    bookings?.data?.map((booking, idx) => {
                                        const customerName = booking.customer?.name || 'Unknown';
                                        const customerPhone = booking.customer?.phone || '';
                                        
                                        const pickup = booking.pickup_address || {};
                                        const pickupDisplay = pickup.city && pickup.state 
                                            ? `${pickup.city}, ${pickup.state}` 
                                            : 'N/A';
                                        
                                        const delivery = booking.delivery_address || {};
                                        const deliveryDisplay = delivery.city && delivery.state 
                                            ? `${delivery.city}, ${delivery.state}` 
                                            : 'N/A';

                                        // ✅ Get mapped status based on dispatch_status
                                        const displayStatus = mapDispatchToRequestStatus(booking.dispatch_status);

                                        return (
                                            <tr key={booking.id} className="border-b border-border hover:bg-muted/20 transition-colors group">
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {(bookings?.from || 0) + idx + 1}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">
                                                    {booking.reference}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div>
                                                        <p className="text-sm font-medium text-foreground">{customerName}</p>
                                                        {customerPhone && (
                                                            <p className="text-xs text-muted-foreground">{customerPhone}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3 text-green-500 flex-shrink-0" />
                                                        <span className="truncate max-w-[100px]">{pickupDisplay}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3 text-blue-500 flex-shrink-0" />
                                                        <span className="truncate max-w-[100px]">{deliveryDisplay}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-foreground">
                                                    {booking.truck_type || 'N/A'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-foreground">
                                                    ${Number(booking.sales_amount)?.toFixed(2) || '0.00'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-foreground">
                                                    {booking.carrier_name || (
                                                        <span className="text-muted-foreground italic">Unassigned</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {/* ✅ Show mapped status instead of request_status */}
                                                    <StatusBadge status={displayStatus} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <DispatchStatusBadge status={booking.dispatch_status} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-1">
                                                        <Link
                                                            href={`/dispatch/bookings/${booking.id}`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            title="View Booking"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <Link
                                                            href={`/dispatch/bookings/${booking.id}/edit`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            title="Edit Booking"
                                                        >
                                                            <Edit className="h-3.5 w-3.5" />
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {bookings?.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{bookings?.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{bookings?.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{bookings?.total ?? 0}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: bookings?.current_page === 1 },
                                    { icon: ChevronLeft, page: (bookings?.current_page || 1) - 1, disabled: bookings?.current_page === 1 },
                                    { icon: ChevronRight, page: (bookings?.current_page || 1) + 1, disabled: bookings?.current_page === bookings?.last_page },
                                    { icon: ChevronsRight, page: bookings?.last_page || 1, disabled: bookings?.current_page === bookings?.last_page },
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

                {/* Dispatcher Tips */}
                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                            <UserCog className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-foreground">Dispatcher Actions</p>
                            <p className="text-xs text-muted-foreground">
                                You can view and edit bookings. Use the Dispatch Board to manage carriers and assignments.
                            </p>
                        </div>
                        <Link
                            href="/dispatch/board"
                            className="ml-auto text-sm text-[#00AEEF] hover:underline flex items-center gap-1"
                        >
                            Go to Dispatch Board <ChevronsRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}