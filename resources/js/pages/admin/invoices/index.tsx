// resources/js/Pages/admin/invoices/index.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    FileText,
    Search,
    Filter,
    X,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    DollarSign,
    Calendar,
    User,
    Building2,
    CheckCircle,
    AlertCircle,
    Clock,
    CreditCard,
    Printer,
    Download,
    Mail,
} from 'lucide-react';
import { useState } from 'react';

type Invoice = {
    id: number;
    invoice_no: string;
    booking_id: number;
    customer_id: number;
    amount: string;
    tax: string;
    discount: string;
    total_amount: string;
    invoice_date: string | null;
    due_date: string | null;
    payment_method: string | null;
    status: string;
    notes: string | null;
    created_at: string;
    booking?: { reference: string };
    customer?: { name: string; phone: string; email: string };
    createdBy?: { name: string };
};

type Props = {
    invoices: {
        data: Invoice[];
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
        paid: number;
        pending: number;
        overdue: number;
        draft: number;
    };
    totalCount: number;
};

// ✅ Normalize status function (matching payments page)
function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

// ✅ Status styles with proper keys
const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'draft': { bg: '#f1f5f9', color: '#64748b', icon: FileText, label: 'Draft' },
    'sent': { bg: '#eff6ff', color: '#3b82f6', icon: Clock, label: 'Sent' },
    'pending': { bg: '#fef3c7', color: '#d97706', icon: AlertCircle, label: 'Pending' },
    'partially paid': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Partially Paid' },
    'paid': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Paid' },
    'overdue': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Overdue' },
    'cancelled': { bg: '#f1f5f9', color: '#64748b', icon: X, label: 'Cancelled' },
};

// ✅ StatusBadge with normalization (matching payments page)
function StatusBadge({ status }: { status: string }) {
    const key = normalizeStatus(status);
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

// ✅ StatCard with theme matching payments page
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

// ✅ FilterSelect with theme matching payments page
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

// ✅ ColHeader with theme matching payments page
function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

export default function AdminInvoices({ invoices, filters, stats, totalCount }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [methodFilter, setMethodFilter] = useState(filters.payment_method ?? '');

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            payment_method: methodFilter || undefined,
            ...params,
        };
        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') delete queryParams[key];
        });
        router.get('/admin/invoices', queryParams, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setMethodFilter('');
        setSearch('');
        router.get('/admin/invoices', { per_page: perPage }, { preserveState: true, replace: true });
    };

    const formatCurrency = (amount: string | number) => `$${Number(amount).toFixed(2)}`;
    const formatDate = (date: string | null) => date ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

    // ✅ Get status options with proper labels
    const statusOptions = [
        'Draft', 'Sent', 'Pending', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'
    ];

    // ✅ Payment method options
    const paymentMethodOptions = ['Zelle', 'Venmo', 'Stripe', 'ACH', 'Cash', 'Check', 'Wire Transfer', 'Other'];

    return (
        <>
            <Head title="Invoices" />
            <div className="flex flex-col gap-5 p-6 max-w-full">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Invoices</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <FileText className="h-6 w-6 text-[#00AEEF]" />
                            Invoices
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">Manage all invoices</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    <StatCard title="Total" value={stats.total} icon={FileText} color="#3b82f6" />
                    <StatCard title="Amount" value={formatCurrency(stats.totalAmount)} icon={DollarSign} color="#10B981" />
                    <StatCard title="Paid" value={stats.paid} icon={CheckCircle} color="#059669" />
                    <StatCard title="Pending" value={stats.pending} icon={Clock} color="#d97706" />
                    <StatCard title="Overdue" value={stats.overdue} icon={AlertCircle} color="#dc2626" />
                    <StatCard title="Draft" value={stats.draft} icon={FileText} color="#64748b" />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect 
                        label="Status" 
                        options={statusOptions} 
                        value={statusFilter}
                        onChange={(v) => { setStatusFilter(v); applyFilter({ status: v, page: 1 }); }} 
                    />
                    <FilterSelect 
                        label="Payment Method" 
                        options={paymentMethodOptions}
                        value={methodFilter} 
                        onChange={(v) => { setMethodFilter(v); applyFilter({ payment_method: v, page: 1 }); }} 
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
                                    placeholder="Search invoices..." 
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
                                    <ColHeader label="Invoice No" />
                                    <ColHeader label="Order" />
                                    <ColHeader label="Customer" />
                                    <ColHeader label="Amount" />
                                    <ColHeader label="Total" />
                                    <ColHeader label="Date" />
                                    <ColHeader label="Due Date" />
                                    <ColHeader label="Status" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <FileText className="h-12 w-12 text-muted-foreground/30" />
                                                <p>No invoices found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    invoices.data.map((invoice, idx) => (
                                        <tr key={invoice.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{invoices.from + idx}</td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-[#00AEEF]">{invoice.invoice_no}</td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">{invoice.booking?.reference || '—'}</td>
                                            <td className="px-4 py-3.5 text-sm font-medium text-foreground">{invoice.customer?.name || '—'}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{formatCurrency(invoice.amount)}</td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-emerald-600">{formatCurrency(invoice.total_amount)}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{formatDate(invoice.invoice_date)}</td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">{formatDate(invoice.due_date)}</td>
                                            <td className="px-4 py-3.5"><StatusBadge status={invoice.status} /></td>
                                            <td className="px-4 py-3.5">
                                                <Link 
                                                    href={`/admin/invoices/${invoice.id}`} 
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" 
                                                    title="View"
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
                    {invoices.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{invoices.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{invoices.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{invoices.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: invoices.current_page === 1 },
                                    { icon: ChevronLeft, page: invoices.current_page - 1, disabled: invoices.current_page === 1 },
                                    { icon: ChevronRight, page: invoices.current_page + 1, disabled: invoices.current_page === invoices.last_page },
                                    { icon: ChevronsRight, page: invoices.last_page, disabled: invoices.current_page === invoices.last_page },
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