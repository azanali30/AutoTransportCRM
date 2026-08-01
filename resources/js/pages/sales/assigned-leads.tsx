import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ListChecks,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    Filter,
    X,
    FileText,
    CheckCircle,
    Clock,
    AlertCircle,
    User as UserIcon,
    Phone,
    Mail,
    Calendar,
    MapPin,
    Edit,
    Save,
    XCircle,
    Check,
    Loader2,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Lead = {
    id: number;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    pickup_city: string;
    pickup_state: string;
    delivery_city: string;
    delivery_state: string;
    category: string;
    year: string;
    make: string;
    model: string;
    vin: string;
    status: string;
    lowest_offer: number;
    notes: string | null;
    created_at: string;
    sales_agent_id: number | null;
    sales_agent?: { id: number; name: string; email: string };
    uship_agent?: { id: number; name: string };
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
    leads: Paginated<Lead>;
    filters: Record<string, string>;
    totalCount: number;
    categories: string[];
    statuses: string[];
    flash?: {
        success?: string;
        error?: string;
    };
};

const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'New': { bg: '#eff6ff', color: '#3b82f6', icon: FileText, label: 'New' },
    'Assigned': { bg: '#fef3c7', color: '#d97706', icon: UserIcon, label: 'Assigned' },
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Clock, label: 'In Progress' },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
};

function StatusBadge({ status, onClick }: { status: string; onClick?: () => void }) {
    const style = statusStyles[status] || statusStyles['New'];
    const Icon = style.icon;
    
    return (
        <span 
            onClick={onClick}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity`}
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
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

export default function AssignedLeads({ leads, filters, totalCount, categories, statuses, flash }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category ?? '');
    const [editingStatus, setEditingStatus] = useState<number | null>(null);
    const [updating, setUpdating] = useState(false);
    const [updatingLeadId, setUpdatingLeadId] = useState<number | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastType, setToastType] = useState<'success' | 'error'>('success');

    // Handle flash messages
    useEffect(() => {
        if (flash?.success) {
            showToast(flash.success, 'success');
        }

        if (flash?.error) {
            showToast(flash.error, 'error');
        }
    }, [flash]);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToastMessage(message);
        setToastType(type);
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            setToastMessage(null);
        }, 3000);
    };

    const applyFilter = (params: object) => {
        router.get('/sales/assigned-leads', { 
            search, 
            per_page: perPage, 
            status: statusFilter,
            category: categoryFilter,
            ...params 
        }, {
            preserveState: true, 
            replace: true,
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        if (key === 'status') {
setStatusFilter(value);
}

        if (key === 'category') {
setCategoryFilter(value);
}

        applyFilter({ [key]: value, page: 1 });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setCategoryFilter('');
        setSearch('');
        applyFilter({ status: '', category: '', search: '', page: 1 });
    };

    const updateStatus = (leadId: number, newStatus: string) => {
        setUpdating(true);
        setUpdatingLeadId(leadId);
        
        router.patch(`/sales/assigned-leads/${leadId}/status`, { status: newStatus }, {
            onSuccess: () => {
                setEditingStatus(null);
                setUpdating(false);
                setUpdatingLeadId(null);
            },
            onError: () => {
                setUpdating(false);
                setUpdatingLeadId(null);
            }
        });
    };

    const contactCustomer = (phone: string) => {
        if (phone) {
            window.location.href = `tel:${phone}`;
        }
    };

    const convertToQuote = (leadId: number) => {
        if (confirm('Convert this lead to a quote?')) {
            router.post(`/sales/assigned-leads/${leadId}/convert-to-quote`, {}, {
                onSuccess: () => {
                    // Success message will come from flash
                },
                onError: () => {
                    showToast('Failed to convert lead to quote', 'error');
                }
            });
        }
    };

    const getStatusCount = (status: string) => {
        return leads.data.filter(l => l.status === status).length;
    };

    return (
        <>
            <Head title="My Assigned Leads" />
            <div className="flex flex-col gap-5 p-6">

                {/* Toast Notification */}
                {toastMessage && (
                    <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all duration-300 ${
                        toastType === 'success' ? 'bg-green-500' : 'bg-red-500'
                    }`}>
                        {toastMessage}
                    </div>
                )}

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Sales / <span className="font-medium text-foreground">My Assigned Leads</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <ListChecks className="h-6 w-6 text-[#00AEEF]" />
                            My Assigned Leads
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Leads assigned to you by the UShip Agent
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm bg-muted px-3 py-1 rounded-full">
                            {totalCount} Total
                        </span>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {statuses.map((status) => {
                        const count = getStatusCount(status);
                        const style = statusStyles[status];

                        return (
                            <div 
                                key={status}
                                className={`rounded-xl border border-border bg-card p-3 text-center cursor-pointer hover:shadow-md transition-shadow ${
                                    statusFilter === status ? 'ring-2 ring-[#00AEEF]' : ''
                                }`}
                                onClick={() => handleFilterChange('status', statusFilter === status ? '' : status)}
                            >
                                <div className="flex items-center justify-center gap-1">
                                    {style && <style.icon className="h-3 w-3" style={{ color: style.color }} />}
                                    <span className="text-xs text-muted-foreground">{style?.label || status}</span>
                                </div>
                                <p className="text-lg font-bold">{count}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <div className="flex flex-col gap-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                        <div className="relative">
                            <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <select
                                value={statusFilter}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                            >
                                <option value="">All</option>
                                {statuses.map(s => <option key={s}>{s}</option>)}
                            </select>
                            <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">Category</label>
                        <div className="relative">
                            <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <select
                                value={categoryFilter}
                                onChange={(e) => handleFilterChange('category', e.target.value)}
                                className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                            >
                                <option value="">All Categories</option>
                                {categories.map(c => <option key={c}>{c}</option>)}
                            </select>
                            <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                    </div>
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
                                    placeholder="Search leads..."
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
                                    <ColHeader label="Customer" />
                                    <ColHeader label="Pickup" />
                                    <ColHeader label="Delivery" />
                                    <ColHeader label="Vehicle" />
                                    <ColHeader label="Category" />
                                    <ColHeader label="Status" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <ListChecks className="h-12 w-12 text-muted-foreground/30" />
                                                <p>No leads assigned to you</p>
                                                <p className="text-xs">When leads are assigned, they will appear here</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    leads.data.map((lead, idx) => (
                                        <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {(leads.from || 0) + idx}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">{lead.customer_name}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <button 
                                                            onClick={() => contactCustomer(lead.customer_phone)}
                                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                                                        >
                                                            <Phone className="h-3 w-3" />
                                                            {lead.customer_phone}
                                                        </button>
                                                        {lead.customer_email && (
                                                            <a href={`mailto:${lead.customer_email}`} className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
                                                                <Mail className="h-3 w-3" />
                                                                {lead.customer_email}
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-muted-foreground/50" />
                                                    {lead.pickup_city}, {lead.pickup_state}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 text-muted-foreground/50" />
                                                    {lead.delivery_city}, {lead.delivery_state}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {lead.year} {lead.make} {lead.model}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <span className="inline-flex items-center rounded-full bg-muted/50 px-2 py-0.5 text-xs">
                                                    {lead.category || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {editingStatus === lead.id ? (
                                                    <div className="flex items-center gap-1">
                                                        <select
                                                            value={lead.status}
                                                            onChange={(e) => updateStatus(lead.id, e.target.value)}
                                                            className="rounded-lg border border-border bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                            disabled={updating && updatingLeadId === lead.id}
                                                        >
                                                            {statuses.map(s => (
                                                                <option key={s} value={s}>{s}</option>
                                                            ))}
                                                        </select>
                                                        {updating && updatingLeadId === lead.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin text-[#00AEEF]" />
                                                        ) : (
                                                            <button 
                                                                onClick={() => setEditingStatus(null)}
                                                                className="text-muted-foreground hover:text-foreground transition-colors"
                                                                title="Cancel"
                                                            >
                                                                <XCircle className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <StatusBadge 
                                                            status={lead.status} 
                                                            onClick={() => setEditingStatus(lead.id)}
                                                        />
                                                        <button 
                                                            onClick={() => setEditingStatus(lead.id)}
                                                            className="text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
                                                            title="Update Status"
                                                        >
                                                            <Edit className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link 
                                                        href={`/sales/assigned-leads/${lead.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => convertToQuote(lead.id)}
                                                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/30 px-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors border border-blue-200 dark:border-blue-800"
                                                        title="Convert to Quote"
                                                    >
                                                        <FileText className="h-3.5 w-3.5" />
                                                        Quote
                                                    </button>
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
                            Showing <span className="font-medium text-foreground">{leads.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{leads.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{leads.total}</span> entries
                            {totalCount > leads.total && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: leads.current_page === 1 },
                                { icon: ChevronLeft, page: leads.current_page - 1, disabled: leads.current_page === 1 },
                                { icon: ChevronRight, page: leads.current_page + 1, disabled: leads.current_page === leads.last_page },
                                { icon: ChevronsRight, page: leads.last_page, disabled: leads.current_page === leads.last_page },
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