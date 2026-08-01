import { Head, Link, router } from '@inertiajs/react';
import {
    Anchor,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    CheckCircle,
    Clock,
    AlertCircle,
    User,
    MapPin,
    Calendar,
    DollarSign,
    Phone,
    Mail,
} from 'lucide-react';
import { useState } from 'react';

type AssignedLead = {
    id: number;
    name: string;
    email: string;
    phone: string;
    origin: string;
    destination: string;
    vehicle: string;
    amount: number;
    status: 'In Progress' | 'Completed' | 'Cancelled';
    assigned_date: string;
    created_at: string;
    assigned_by: string;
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
    leads: Paginated<AssignedLead>;
    filters?: Record<string, string>;
    totalCount: number;
};

const statusStyles: Record<string, { bg: string; color: string; icon: any }> = {
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Clock },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['In Progress'];
    const Icon = style.icon;
    
    return (
        <span 
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {status}
        </span>
    );
}

export default function AssignedLeads({ leads, filters = {}, totalCount }: Props) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);

    const applyFilter = (params: object) => {
        router.get('/uship/assigned', { 
            search, 
            per_page: perPage, 
            ...params 
        }, {
            preserveState: true, 
            replace: true,
        });
    };

    // Calculate stats safely
    const inProgressCount = leads?.data?.filter(l => l.status === 'In Progress').length || 0;
    const completedCount = leads?.data?.filter(l => l.status === 'Completed').length || 0;
    const cancelledCount = leads?.data?.filter(l => l.status === 'Cancelled').length || 0;

    return (
        <>
            <Head title="Assigned Leads" />
            <div className="flex flex-col gap-5 p-6">

                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / UShip / <span className="font-medium text-foreground">Assigned Leads</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Assigned Leads</h1>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-100 p-2.5">
                                <Clock className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">In Progress</p>
                                <p className="text-xl font-bold">{inProgressCount}</p>
                            </div>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-green-100 p-2.5">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Completed</p>
                                <p className="text-xl font-bold">{completedCount}</p>
                            </div>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-red-100 p-2.5">
                                <AlertCircle className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Cancelled</p>
                                <p className="text-xl font-bold">{cancelledCount}</p>
                            </div>
                        </div>
                    </div>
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
                                    placeholder="Search assigned leads..."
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
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Vehicle</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Route</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Assigned By</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads?.data?.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                                            No assigned leads found
                                        </td>
                                    </tr>
                                ) : (
                                    leads?.data?.map((lead, idx) => (
                                        <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {(leads?.from || 0) + idx}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                                                        {lead.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-foreground">{lead.name}</p>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <Phone className="h-3 w-3" />
                                                            {lead.phone || 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {lead.vehicle || 'N/A'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-muted-foreground">From: {lead.origin || 'N/A'}</span>
                                                    <span className="text-xs text-muted-foreground">To: {lead.destination || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-foreground">
                                                ${lead.amount?.toFixed(2) || '0.00'}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {lead.assigned_by || 'N/A'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={lead.status} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <Link 
                                                    href={`/uship/assigned/${lead.id}`}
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
                            Showing <span className="font-medium text-foreground">{leads?.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{leads?.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{leads?.total ?? 0}</span> entries
                            {totalCount > (leads?.total ?? 0) && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: leads?.current_page === 1 },
                                { icon: ChevronLeft, page: (leads?.current_page || 1) - 1, disabled: leads?.current_page === 1 },
                                { icon: ChevronRight, page: (leads?.current_page || 1) + 1, disabled: leads?.current_page === leads?.last_page },
                                { icon: ChevronsRight, page: leads?.last_page || 1, disabled: leads?.current_page === leads?.last_page },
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