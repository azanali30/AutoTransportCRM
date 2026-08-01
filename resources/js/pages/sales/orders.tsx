import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
    ChevronsUpDown, Filter, Plus, Search, X, Eye, Edit, RefreshCw,
    Truck, Package, CheckCircle, Clock, AlertCircle,
    Ship, Phone,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

type Booking = {
    id: number;
    reference: string;
    customer: {
        id: number;
        name: string;
    } | null;
    booked_by: {
        id: number;
        name: string;
    } | null;
    approved_by: {
        id: number;
        name: string;
    } | null;
    payment_mode: string;
    sales_amount: string;
    dispatcher_amount: string | null;
    driver_amount: string | null;
    request_status: string;
    deal_status: string;
    dispatch_status: string;
    order_source: string;
    created_at: string;
    updated_at: string;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
};

type Props = {
    bookings: Paginated<Booking>;
    filters: Record<string, string>;
    totalCount: number;
    lastUpdated?: string;
};

const requestStatusStyle: Record<string, { bg: string; color: string }> = {
    Pending: { bg: '#fefce8', color: '#ca8a04' },
    Approved: { bg: '#f0fdf4', color: '#16a34a' },
    Rejected: { bg: '#fef2f2', color: '#dc2626' },
    Completed: { bg: '#eff6ff', color: '#2563eb' },
};

const dealStatusStyle: Record<string, { bg: string; color: string }> = {
    Open: { bg: '#eff6ff', color: '#3b82f6' },
    Won: { bg: '#f0fdf4', color: '#16a34a' },
    Lost: { bg: '#fef2f2', color: '#dc2626' },
    'On Hold': { bg: '#fff7ed', color: '#ea580c' },
};

const dispatchStatusStyle: Record<string, { bg: string; color: string; icon: any; label: string; short: string }> = {
    'listed': {
        bg: '#e0f2fe',
        color: '#0284c7',
        icon: Package,
        label: 'Listed',
        short: 'L'
    },
    'dispatched': {
        bg: '#fef3c7',
        color: '#d97706',
        icon: Truck,
        label: 'Dispatched',
        short: 'D'
    },
    'picked_up': {
        bg: '#dbeafe',
        color: '#2563eb',
        icon: CheckCircle,
        label: 'Picked Up',
        short: 'P'
    },
    'delivered': {
        bg: '#d1fae5',
        color: '#059669',
        icon: CheckCircle,
        label: 'Delivered',
        short: 'd'
    },
    'cancelled': {
        bg: '#fee2e2',
        color: '#dc2626',
        icon: AlertCircle,
        label: 'Cancelled',
        short: 'C'
    },
};

// ✅ Order Source Badge Component
function OrderSourceBadge({ source }: { source: string | null }) {
    const styles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
        'uship': {
            bg: '#eff6ff',
            color: '#00AEEF',
            icon: Ship,
            label: 'UShip Lead'
        },
        'cold_outreach': {
            bg: '#fff7ed',
            color: '#F97316',
            icon: Phone,
            label: 'Cold Outreach'
        }
    };

    const style = source ? styles[source] : null;

    if (!style) {
        return (
            <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground bg-muted">
                —
            </span>
        );
    }

    const Icon = style.icon;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

// ✅ Helper function to normalize dispatch status
function normalizeDispatchStatus(status: string): string {
    if (!status) {
        return 'listed';
    }

    const lower = status.toLowerCase();

    const mapping: Record<string, string> = {
        'pending': 'listed',
        'assigned': 'dispatched',
        'in_transit': 'dispatched',
        'in transit': 'dispatched',
        'completed': 'delivered',
        'picked up': 'picked_up',
        'pickedup': 'picked_up',
        'picked_up': 'picked_up',
        'dispatched': 'dispatched',
        'listed': 'listed',
        'delivered': 'delivered',
        'cancelled': 'cancelled',
    };

    return mapping[lower] || lower;
}

function FilterSelect({ label, options, value, onChange }: {
    label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
    return (
        <div className="flex flex-col gap-1 min-w-[150px]">
            <label className="text-xs font-medium text-muted-foreground">{label}</label>
            <div className="relative">
                <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <select
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                >
                    <option value="">— Select All —</option>
                    {options.map(o => <option key={o}>{o}</option>)}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

function ColH({ label, onSort, field, currentField, currentDirection }: {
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
            <div className={`flex items-center gap-1 ${onSort ? 'cursor-pointer hover:text-foreground' : ''}`}>
                {label}
                <ChevronsUpDown className={`h-3 w-3 opacity-50 transition-transform ${isActive ? 'text-[#00AEEF] rotate-180' : ''}`} />
            </div>
        </th>
    );
}

function DispatchStatusBadge({ status }: { status: string }) {
    const normalizedStatus = normalizeDispatchStatus(status);
    const style = dispatchStatusStyle[normalizedStatus] || dispatchStatusStyle['listed'];
    const Icon = style.icon;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tracking-wide"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-current/20 text-[10px] font-extrabold">
                {style.short}
            </span>
            <span className="font-medium">{style.label}</span>
        </span>
    );
}

// ✅ Status badge for reference column
function ReferenceStatusBadge({ status }: { status: string }) {
    const normalizedStatus = normalizeDispatchStatus(status);
    
    const styles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
        'listed': {
            bg: 'bg-blue-50',
            color: 'text-blue-700',
            icon: Package,
            label: 'Listed'
        },
        'dispatched': {
            bg: 'bg-amber-50',
            color: 'text-amber-700',
            icon: Truck,
            label: 'Dispatched'
        },
        'picked_up': {
            bg: 'bg-blue-50',
            color: 'text-blue-700',
            icon: CheckCircle,
            label: 'Picked Up'
        },
        'delivered': {
            bg: 'bg-green-50',
            color: 'text-green-700',
            icon: CheckCircle,
            label: 'Delivered'
        },
        'cancelled': {
            bg: 'bg-red-50',
            color: 'text-red-700',
            icon: AlertCircle,
            label: 'Cancelled'
        },
    };

    const style = styles[normalizedStatus] || styles['listed'];
    const Icon = style.icon;

    return (
        <span className={`ml-2 inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${style.bg} ${style.color}`}>
            <Icon className="h-2.5 w-2.5" />
            {style.label}
        </span>
    );
}

export default function Bookings({ bookings, filters, totalCount, lastUpdated }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [dealStatus, setDealStatus] = useState(filters.deal_status ?? '');
    const [reqStatus, setReqStatus] = useState(filters.request_status ?? '');
    const [paymentMode, setPaymentMode] = useState(filters.payment_mode ?? '');
    const [dispatchStatus, setDispatchStatus] = useState(filters.dispatch_status ?? '');
    const [orderSource, setOrderSource] = useState(filters.order_source ?? '');
    const [sortField, setSortField] = useState(filters.sort_field ?? 'created_at');
    const [sortDirection, setSortDirection] = useState(filters.sort_direction ?? 'desc');
    const [isPolling, setIsPolling] = useState(false);
    const [lastUpdate, setLastUpdate] = useState(lastUpdated || new Date().toLocaleTimeString());
    const [showDispatchNotification, setShowDispatchNotification] = useState(false);
    const [dispatchedBookingRef, setDispatchedBookingRef] = useState<string | null>(null);
    const prevBookingsRef = useRef<Booking[]>([]);

    const go = (params: object) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            deal_status: dealStatus || undefined,
            request_status: reqStatus || undefined,
            payment_mode: paymentMode || undefined,
            dispatch_status: dispatchStatus || undefined,
            order_source: orderSource || undefined,
            sort_field: sortField || undefined,
            sort_direction: sortDirection || undefined,
            ...params
        };

        Object.keys(queryParams).forEach(key => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/sales/orders', queryParams, {
            preserveState: true,
            replace: true,
            onSuccess: () => {
                setLastUpdate(new Date().toLocaleTimeString());
                setIsPolling(false);
            }
        });
    };

    const clearFilters = () => {
        setDealStatus('');
        setReqStatus('');
        setPaymentMode('');
        setDispatchStatus('');
        setOrderSource('');
        setSearch('');
        setSortField('created_at');
        setSortDirection('desc');
        go({
            deal_status: '',
            request_status: '',
            payment_mode: '',
            dispatch_status: '',
            order_source: '',
            search: '',
            page: 1,
            sort_field: 'created_at',
            sort_direction: 'desc'
        });
    };

    const handleSort = (field: string) => {
        const newDirection = sortField === field && sortDirection === 'desc' ? 'asc' : 'desc';
        setSortField(field);
        setSortDirection(newDirection);
        go({ sort_field: field, sort_direction: newDirection, page: 1 });
    };

    const forceRefresh = () => {
        setIsPolling(true);
        router.reload({
            only: ['bookings', 'totalCount', 'lastUpdated'],
            onSuccess: () => {
                setLastUpdate(new Date().toLocaleTimeString());
                setIsPolling(false);
            },
            onError: () => setIsPolling(false)
        });
    };

    useEffect(() => {
        const currentBookings = bookings.data;
        const prevBookings = prevBookingsRef.current;

        if (prevBookings.length > 0) {
            currentBookings.forEach((currentBooking) => {
                const prevBooking = prevBookings.find(b => b.id === currentBooking.id);

                if (prevBooking) {
                    const prevNormalized = normalizeDispatchStatus(prevBooking.dispatch_status);
                    const currentNormalized = normalizeDispatchStatus(currentBooking.dispatch_status);

                    if (prevNormalized !== 'dispatched' && currentNormalized === 'dispatched') {
                        setDispatchedBookingRef(currentBooking.reference);
                        setShowDispatchNotification(true);

                        setTimeout(() => {
                            setShowDispatchNotification(false);
                        }, 5000);
                    }
                }
            });
        }

        prevBookingsRef.current = currentBookings;
    }, [bookings.data]);

    // Live Polling - Auto refresh every 15 seconds
    useEffect(() => {
        let intervalId: NodeJS.Timeout;
        let isMounted = true;

        const pollData = () => {
            if (isMounted && !isPolling) {
                setIsPolling(true);
                router.reload({
                    only: ['bookings', 'totalCount', 'lastUpdated'],
                    onSuccess: () => {
                        if (isMounted) {
                            setLastUpdate(new Date().toLocaleTimeString());
                            setIsPolling(false);
                        }
                    },
                    onError: () => {
                        if (isMounted) {
                            setIsPolling(false);
                        }
                    }
                });
            }
        };

        intervalId = setInterval(pollData, 15000);

        return () => {
            isMounted = false;

            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [isPolling]);

    const dispatchStatusOptions = ['listed', 'dispatched', 'picked_up', 'delivered', 'cancelled'];

    return (
        <>
            <Head title="Bookings" />
            <div className="flex flex-col gap-5 p-6">
                {/* Dispatch Notification */}
                {showDispatchNotification && dispatchedBookingRef && (
                    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
                        <div className="rounded-lg bg-green-50 border border-green-200 p-4 shadow-lg max-w-sm">
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0">
                                    <Truck className="h-5 w-5 text-green-600" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-green-800">
                                        Booking Dispatched!
                                    </p>
                                    <p className="text-xs text-green-700 mt-0.5">
                                        {dispatchedBookingRef} has been dispatched successfully.
                                    </p>
                                    <button
                                        onClick={() => setShowDispatchNotification(false)}
                                        className="mt-2 text-xs font-medium text-green-700 hover:text-green-900"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Bookings / <span className="font-medium text-foreground">List</span>
                        </p>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Bookings</h1>
                            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                Auto-refresh: 15s
                            </span>
                            {isPolling && (
                                <span className="text-xs text-[#00AEEF] animate-pulse flex items-center gap-1">
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                    Updating...
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Last updated: {lastUpdate} • {totalCount} total records
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={forceRefresh}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                            disabled={isPolling}
                        >
                            <RefreshCw className={`h-4 w-4 ${isPolling ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <Link
                            href="/sales/orders/new"
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Plus className="h-4 w-4" /> New Booking
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect
                        label="Deal Status"
                        options={['Open', 'Won', 'Lost', 'On Hold']}
                        value={dealStatus}
                        onChange={v => {
                            setDealStatus(v);
                            go({ deal_status: v, page: 1 });
                        }}
                    />
                    <FilterSelect
                        label="Request Status"
                        options={['Pending', 'Approved', 'Rejected', 'Completed']}
                        value={reqStatus}
                        onChange={v => {
                            setReqStatus(v);
                            go({ request_status: v, page: 1 });
                        }}
                    />
                    <FilterSelect
                        label="Dispatch Status"
                        options={dispatchStatusOptions.map(s => s.replace('_', ' ').toUpperCase())}
                        value={dispatchStatus}
                        onChange={v => {
                            setDispatchStatus(v);
                            go({ dispatch_status: v, page: 1 });
                        }}
                    />
                    <FilterSelect
                        label="Order Source"
                        options={['UShip Lead', 'Cold Outreach']}
                        value={orderSource}
                        onChange={v => {
                            setOrderSource(v);
                            go({ order_source: v, page: 1 });
                        }}
                    />
                    <FilterSelect
                        label="Payment Mode"
                        options={['Cash', 'Credit Card', 'Bank Transfer', 'Zelle']}
                        value={paymentMode}
                        onChange={v => {
                            setPaymentMode(v);
                            go({ payment_mode: v, page: 1 });
                        }}
                    />
                    <button
                        onClick={clearFilters}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Table card */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select
                                value={perPage}
                                onChange={e => {
                                    const v = Number(e.target.value);
                                    setPerPage(v);
                                    go({ per_page: v, page: 1 });
                                }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                            <span className="ml-2 text-xs text-muted-foreground">
                                (Total: {totalCount} bookings)
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && go({ search, page: 1 })}
                                    placeholder="Search by reference, customer..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-64"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <ColH
                                        label="Reference"
                                        onSort={handleSort}
                                        field="reference"
                                        currentField={sortField}
                                        currentDirection={sortDirection}
                                    />
                                    <ColH
                                        label="Customer"
                                        onSort={handleSort}
                                        field="customer_name"
                                        currentField={sortField}
                                        currentDirection={sortDirection}
                                    />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payment</th>
                                    <ColH
                                        label="Sales Amount"
                                        onSort={handleSort}
                                        field="sales_amount"
                                        currentField={sortField}
                                        currentDirection={sortDirection}
                                    />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dispatcher</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Driver</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dispatch</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Source</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Request Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={14} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="text-4xl">📋</div>
                                                <p className="font-medium">No matching records found</p>
                                                <p className="text-xs">Try adjusting your filters or search terms</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.data.map((b, idx) => {
                                        const rs = requestStatusStyle[b.request_status] ?? { bg: '#f1f5f9', color: '#64748b' };
                                        const ds = dealStatusStyle[b.deal_status] ?? { bg: '#f1f5f9', color: '#64748b' };
                                        const normalizedStatus = normalizeDispatchStatus(b.dispatch_status);
                                        
                                        // Row background based on status
                                        const rowBg = normalizedStatus === 'delivered' ? 'bg-green-50/20' :
                                                      normalizedStatus === 'dispatched' ? 'bg-amber-50/20' :
                                                      normalizedStatus === 'cancelled' ? 'bg-red-50/20' :
                                                      normalizedStatus === 'picked_up' ? 'bg-blue-50/20' : '';

                                        return (
                                            <tr
                                                key={b.id}
                                                className={`border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${rowBg}`}
                                            >
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {(bookings.from || 0) + idx + 1}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold whitespace-nowrap" style={{ color: '#00AEEF' }}>
                                                    {b.reference}
                                                    <ReferenceStatusBadge status={b.dispatch_status || 'listed'} />
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-medium text-foreground whitespace-nowrap">
                                                    {b.customer?.name ?? '–'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                    {b.payment_mode || '–'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-foreground whitespace-nowrap">
                                                    ${Number(b.sales_amount)?.toFixed(2) || '0.00'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                    ${Number(b.dispatcher_amount)?.toFixed(2) || '0.00'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                    ${Number(b.driver_amount)?.toFixed(2) || '0.00'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <DispatchStatusBadge status={b.dispatch_status || 'listed'} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <OrderSourceBadge source={b.order_source || null} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
                                                        style={{ backgroundColor: rs.bg, color: rs.color }}
                                                    >
                                                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: rs.color }} />
                                                        {b.request_status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-1">
                                                        <Link
                                                            href={`/sales/orders/${b.id}`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            title="View Booking"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <Link
                                                            href={`/sales/orders/${b.id}/edit`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            title="Edit Booking"
                                                        >
                                                            <Edit className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                setIsPolling(true);
                                                                router.reload({
                                                                    only: ['bookings', 'totalCount', 'lastUpdated'],
                                                                    onSuccess: () => {
                                                                        setLastUpdate(new Date().toLocaleTimeString());
                                                                        setIsPolling(false);
                                                                    },
                                                                    onError: () => setIsPolling(false)
                                                                });
                                                            }}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            title="Refresh Status"
                                                            disabled={isPolling}
                                                        >
                                                            <RefreshCw className={`h-3.5 w-3.5 ${isPolling ? 'animate-spin' : ''}`} />
                                                        </button>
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
                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{bookings.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{bookings.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{bookings.total}</span> entries
                            {totalCount > bookings.total && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { Icon: ChevronsLeft, page: 1, disabled: bookings.current_page === 1 },
                                { Icon: ChevronLeft, page: bookings.current_page - 1, disabled: bookings.current_page === 1 },
                                { Icon: ChevronRight, page: bookings.current_page + 1, disabled: bookings.current_page === bookings.last_page },
                                { Icon: ChevronsRight, page: bookings.last_page, disabled: bookings.current_page === bookings.last_page },
                            ].map(({ Icon, page, disabled }, i) => (
                                <button
                                    key={i}
                                    disabled={disabled}
                                    onClick={() => go({ page })}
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