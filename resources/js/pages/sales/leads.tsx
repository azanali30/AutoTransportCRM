import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
    ChevronsUpDown, Eye, Plus, Search,
} from 'lucide-react';
import { useState } from 'react';

type Customer = {
    id: number;
    name: string;
    type: string;
    company: string | null;
    phone: string | null;
    phone_secondary: string | null;
    email: string | null;
    status: string;
    created_at: string;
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
    customers: Paginated<Customer>;
    filters: { search?: string; per_page?: number; status?: string };
    totalCount: number;
};

// Status style mapping
const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
    Listed: { 
        bg: '#eff6ff', 
        color: '#3b82f6', 
        label: 'Listed' 
    },
    Dispatch: { 
        bg: '#fef3c7', 
        color: '#d97706', 
        label: 'Dispatch' 
    },
    Pickup: { 
        bg: '#dbeafe', 
        color: '#2563eb', 
        label: 'Pickup' 
    },
    Delivered: { 
        bg: '#d1fae5', 
        color: '#059669', 
        label: 'Delivered' 
    },
    Cancel: { 
        bg: '#fee2e2', 
        color: '#dc2626', 
        label: 'Cancel' 
    },
};

function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || { 
        bg: '#f1f5f9', 
        color: '#64748b', 
        label: status || 'Unknown' 
    };
    
    return (
        <span 
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <span 
                className="h-1.5 w-1.5 rounded-full" 
                style={{ backgroundColor: style.color }} 
            />
            {style.label}
        </span>
    );
}

// Status Filter Component
function StatusFilter({ value, onChange }: { value: string; onChange: (val: string) => void }) {
    const statuses = ['All', 'Listed', 'Dispatch', 'Pickup', 'Delivered', 'Cancel'];
    
    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Status:</span>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
            >
                {statuses.map((status) => (
                    <option key={status} value={status === 'All' ? '' : status}>
                        {status}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default function CustomerList({ customers, filters, totalCount }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(filters.per_page ?? 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');

    const applyFilter = (params: object) => {
        router.get('/sales/leads', { 
            search, 
            per_page: perPage, 
            status: statusFilter,
            ...params 
        }, {
            preserveState: true, 
            replace: true,
        });
    };

    const handleStatusChange = (val: string) => {
        setStatusFilter(val);
        applyFilter({ status: val, page: 1 });
    };

    return (
        <>
            <Head title="Customers" />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Customer / <span className="font-medium text-foreground">List</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Customers</h1>
                    </div>
                    <Link
                        href="/sales/leads/new"
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> New Customer
                    </Link>
                </div>

                {/* Table card */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-4 flex-wrap">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <select
                                    value={perPage}
                                    onChange={e => {
 const v = Number(e.target.value); setPerPage(v); applyFilter({ per_page: v, page: 1 }); 
}}
                                    className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                >
                                    {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                                </select>
                                <span>entries per page</span>
                            </div>
                            
                            {/* Status Filter */}
                            <StatusFilter 
                                value={statusFilter} 
                                onChange={handleStatusChange} 
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sl. No.</th>
                                    <ColHeader label="Name" />
                                    <ColHeader label="Type" />
                                    <ColHeader label="Dealer" />
                                    <ColHeader label="Mobile (Primary)" />
                                    <ColHeader label="Mobile (Secondary)" />
                                    <ColHeader label="Email" />
                                    <ColHeader label="Status" />
                                    <ColHeader label="Added On" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.data.length === 0 ? (
                                    <tr><td colSpan={10} className="py-12 text-center text-sm text-muted-foreground">No matching records found</td></tr>
                                ) : customers.data.map((c, idx) => (
                                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                                        <td className="px-4 py-3.5 text-sm text-muted-foreground">{customers.from + idx}</td>
                                        <td className="px-4 py-3.5 text-sm font-semibold" style={{ color: '#00AEEF' }}>{c.name}</td>
                                        <td className="px-4 py-3.5 text-sm text-foreground">{c.type}</td>
                                        <td className="px-4 py-3.5 text-sm text-muted-foreground">{c.company ?? '–'}</td>
                                        <td className="px-4 py-3.5 text-sm text-foreground">
                                            {c.phone ? <span className="flex items-center gap-1">🇺🇸 +1 {c.phone}</span> : '–'}
                                        </td>
                                        <td className="px-4 py-3.5 text-sm text-foreground">
                                            {c.phone_secondary ? <span className="flex items-center gap-1">🇺🇸 +1 {c.phone_secondary}</span> : '–'}
                                        </td>
                                        <td className="px-4 py-3.5 text-sm text-muted-foreground">{c.email ?? '–'}</td>
                                        <td className="px-4 py-3.5">
                                            <StatusBadge status={c.status || 'Listed'} />
                                        </td>
                                        <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                            {new Date(c.created_at).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <Link href={`/sales/leads/${c.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                <Eye className="h-3.5 w-3.5" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{customers.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{customers.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{customers.total}</span> entries
                            <span className="text-muted-foreground"> (filtered from {totalCount} total entries)</span>
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft,  page: 1,                          disabled: customers.current_page === 1 },
                                { icon: ChevronLeft,   page: customers.current_page - 1, disabled: customers.current_page === 1 },
                                { icon: ChevronRight,  page: customers.current_page + 1, disabled: customers.current_page === customers.last_page },
                                { icon: ChevronsRight, page: customers.last_page,        disabled: customers.current_page === customers.last_page },
                            ].map(({ icon: Icon, page, disabled }, i) => (
                                <button key={i} disabled={disabled}
                                    onClick={() => applyFilter({ page })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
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