// resources/js/Pages/admin/payments/index.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    DollarSign,
    Search,
    Filter,
    X,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    CreditCard,
    Calendar,
    User,
    Building2,
    CheckCircle,
    AlertCircle,
    Clock,
    FileText,
    Banknote,
    Wallet,
    TrendingUp,
    TrendingDown,
    Minus,
} from 'lucide-react';
import { useState } from 'react';

type Payment = {
    id: number;
    payment_ref: string;
    order_id: number;
    customer_id: number;
    amount: string;
    payment_type: string;
    payment_method: string;
    transaction_id: string | null;
    payment_date: string | null;
    notes: string | null;
    received_by: number;
    status: string;
    created_at: string;
    order?: { reference: string; customer?: { name: string } };
    customer?: { name: string };
    receivedBy?: { name: string };
};

type Props = {
    payments: {
        data: Payment[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
    stats: {
        total: number;
        totalAmount: number;
        completed: number;
        pending: number;
        failed: number;
        refunded: number;
    };
    totalCount: number;
};

// Normalizes any status string coming from the database ("in_transit",
// "COMPLETED", " Pending ") into a consistent lookup key, so a DB value that
// doesn't exactly match a hardcoded key still resolves to the right badge
// instead of silently falling back to the same default every time.
function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'pending': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Pending' },
    'completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
    'failed': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Failed' },
    'refunded': { bg: '#fef3c7', color: '#ca8a04', icon: AlertCircle, label: 'Refunded' },
};

function StatusBadge({ status }: { status: string }) {
    const key = normalizeStatus(status);
    // ✅ Unrecognized values show the REAL status text in a neutral badge
    // instead of being silently forced to "Pending".
    const style = statusStyles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        icon: AlertCircle,
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };
    const Icon = style.icon;

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}>
            <Icon className="h-3 w-3" />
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
                <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="h-5 w-5" style={{ color }} />
                </div>
            </div>
        </div>
    );
}

function FilterSelect({ label, options, value, onChange, placeholder = "All" }: {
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
                    {options.map(o => (
                        <option key={o} value={o}>{o}</option>
                    ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

export default function AdminPayments({ payments, filters, stats, totalCount }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [methodFilter, setMethodFilter] = useState(filters.payment_method ?? '');
    const [typeFilter, setTypeFilter] = useState(filters.payment_type ?? '');

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            payment_method: methodFilter || undefined,
            payment_type: typeFilter || undefined,
            ...params,
        };

        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/admin/payments', queryParams, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setMethodFilter('');
        setTypeFilter('');
        setSearch('');
        router.get('/admin/payments', { per_page: perPage }, { preserveState: true, replace: true });
    };

    const formatCurrency = (amount: string | number) => {
        return `$${Number(amount).toFixed(2)}`;
    };

    const formatDate = (date: string | null) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const paymentMethods = ['Zelle', 'Cash App', 'Credit Card', 'ACH', 'Cash', 'Check', 'Wire Transfer', 'Other'];
    const paymentTypes = ['Deposit', 'Balance', 'Full Payment', 'Refund'];

    return (
        <>
            <Head title="Payments" />
            <div className="flex flex-col gap-5 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Payments</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <DollarSign className="h-6 w-6 text-[#00AEEF]" />
                            Payments
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">Manage all payment transactions</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    <StatCard title="Total Payments" value={stats.total} icon={CreditCard} color="#3b82f6" />
                    <StatCard title="Total Amount" value={formatCurrency(stats.totalAmount)} icon={DollarSign} color="#10B981" />
                    <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="#059669" />
                    <StatCard title="Pending" value={stats.pending} icon={Clock} color="#d97706" />
                    <StatCard title="Failed" value={stats.failed} icon={AlertCircle} color="#dc2626" />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect label="Status" options={['Pending', 'Completed', 'Failed', 'Refunded']} value={statusFilter}
                        onChange={(v) => { setStatusFilter(v); applyFilter({ status: v, page: 1 }); }} />
                    <FilterSelect label="Payment Method" options={paymentMethods} value={methodFilter}
                        onChange={(v) => { setMethodFilter(v); applyFilter({ payment_method: v, page: 1 }); }} />
                    <FilterSelect label="Payment Type" options={paymentTypes} value={typeFilter}
                        onChange={(v) => { setTypeFilter(v); applyFilter({ payment_type: v, page: 1 }); }} />
                    <button onClick={clearFilters} className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end">
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select value={perPage} onChange={(e) => {
                                const v = Number(e.target.value); setPerPage(v); applyFilter({ per_page: v, page: 1 });
                            }} className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none">
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input value={search} onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search payments..." className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52" />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <ColHeader label="Payment Ref" />
                                    <ColHeader label="Order" />
                                    <ColHeader label="Customer" />
                                    <ColHeader label="Amount" />
                                    <ColHeader label="Type" />
                                    <ColHeader label="Method" />
                                    <ColHeader label="Date" />
                                    <ColHeader label="Status" />
                                    <ColHeader label="Received By" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={11} className="py-8 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <DollarSign className="h-12 w-12 text-muted-foreground/30" />
                                                <p>No payments found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    payments.data.map((payment, idx) => (
                                        <tr key={payment.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{payments.from + idx}</td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">{payment.payment_ref}</td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">{payment.order?.reference || '—'}</td>
                                            <td className="px-4 py-3.5 text-sm font-medium text-foreground">{payment.customer?.name || '—'}</td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-emerald-600">{formatCurrency(payment.amount)}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{payment.payment_type}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{payment.payment_method}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{formatDate(payment.payment_date)}</td>
                                            <td className="px-4 py-3.5"><StatusBadge status={payment.status} /></td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{payment.receivedBy?.name || '—'}</td>
                                            <td className="px-4 py-3.5">
                                                <Link href={`/admin/payments/${payment.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" title="View">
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
                    {payments.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{payments.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{payments.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{payments.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: payments.current_page === 1 },
                                    { icon: ChevronLeft, page: payments.current_page - 1, disabled: payments.current_page === 1 },
                                    { icon: ChevronRight, page: payments.current_page + 1, disabled: payments.current_page === payments.last_page },
                                    { icon: ChevronsRight, page: payments.last_page, disabled: payments.current_page === payments.last_page },
                                ].map(({ icon: Icon, page, disabled }, i) => (
                                    <button key={i} disabled={disabled} onClick={() => applyFilter({ page })}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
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