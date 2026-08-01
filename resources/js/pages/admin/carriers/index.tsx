// resources/js/Pages/admin/carriers/index.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    Users,
    Search,
    Filter,
    X,
    Eye,
    Plus,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    MapPin,
    Truck,
    Phone,
    Mail,
    Star,
    CheckCircle,
    AlertCircle,
    Clock,
    Building2,
    Calendar,
    FileText,
    User,
    Building,
    Hash,
    Map,
} from 'lucide-react';
import { useState } from 'react';

type Carrier = {
    id: number;
    company_name: string;
    mc_number: string;
    dot_number: string | null;
    contact_person: string;
    phone: string;
    email: string;
    city: string;
    state: string;
    trailer_types: string[];
    insurance_expiry: string | null;
    current_location: string | null;
    current_route: string | null;
    available_capacity: number;
    rating: number;
    status: string;
    created_at: string;
    created_by: { name: string };
};

type Props = {
    carriers: {
        data: Carrier[];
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
        active: number;
        inactive: number;
        suspended: number;
        available: number;
    };
    states: string[];
    trailerTypes: string[];
    statuses: string[];
    totalCount: number;
};

const statusStyles: Record<string, { bg: string; color: string; label: string }> = {
    'active': { bg: '#d1fae5', color: '#059669', label: 'Active' },
    'inactive': { bg: '#fef3c7', color: '#d97706', label: 'Inactive' },
    'suspended': { bg: '#fee2e2', color: '#dc2626', label: 'Suspended' },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['inactive'];

    return (
        <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

function TrailerTypeBadge({ type }: { type: string }) {
    const colors: Record<string, string> = {
        'open': 'bg-blue-100 text-blue-700',
        'enclosed': 'bg-purple-100 text-purple-700',
        'tow_away': 'bg-orange-100 text-orange-700',
        'flatbed': 'bg-green-100 text-green-700',
        'refrigerated': 'bg-cyan-100 text-cyan-700',
        'dry_van': 'bg-indigo-100 text-indigo-700',
    };
    const labels: Record<string, string> = {
        'open': 'Open',
        'enclosed': 'Enclosed',
        'tow_away': 'Tow Away',
        'flatbed': 'Flatbed',
        'refrigerated': 'Refrigerated',
        'dry_van': 'Dry Van',
    };

    return (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors[type] || 'bg-gray-100 text-gray-700'}`}>
            {labels[type] || type.replace('_', ' ').toUpperCase()}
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

export default function AdminCarrierIndex({ carriers, filters, stats, states, trailerTypes, statuses, totalCount }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [stateFilter, setStateFilter] = useState(filters.state ?? '');
    const [trailerFilter, setTrailerFilter] = useState(filters.trailer_type ?? '');

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            state: stateFilter || undefined,
            trailer_type: trailerFilter || undefined,
            ...params,
        };

        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/admin/carriers', queryParams, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setStateFilter('');
        setTrailerFilter('');
        setSearch('');
        router.get('/admin/carriers', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Carrier Management" />
            <div className="flex flex-col gap-5 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Carriers</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Users className="h-6 w-6 text-[#00AEEF]" />
                            Carriers
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            View all transport carriers
                        </p>
                    </div>
                    <Link
                        href="/admin/carriers/create"
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> Add Carrier
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    <StatCard title="Total" value={stats.total} icon={Users} color="#3b82f6" />
                    <StatCard title="Active" value={stats.active} icon={CheckCircle} color="#059669" />
                    <StatCard title="Available" value={stats.available} icon={Truck} color="#8b5cf6" subtitle="Ready for dispatch" />
                    <StatCard title="Inactive" value={stats.inactive} icon={Clock} color="#d97706" />
                    <StatCard title="Suspended" value={stats.suspended} icon={AlertCircle} color="#dc2626" />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect label="Status" options={statuses} value={statusFilter}
                        onChange={(v) => { setStatusFilter(v); applyFilter({ status: v, page: 1 }); }} />
                    <FilterSelect label="State" options={states} value={stateFilter}
                        onChange={(v) => { setStateFilter(v); applyFilter({ state: v, page: 1 }); }} />
                    <FilterSelect label="Trailer Type" options={trailerTypes.map(t => t.replace('_', ' ').toUpperCase())}
                        value={trailerFilter} onChange={(v) => { setTrailerFilter(v); applyFilter({ trailer_type: v, page: 1 }); }} placeholder="All Types" />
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
                            }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none">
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
                                    placeholder="Search carriers..." className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52" />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <ColHeader label="Company" />
                                    <ColHeader label="MC #" />
                                    <ColHeader label="Location" />
                                    <ColHeader label="Trailer Types" />
                                    <ColHeader label="Capacity" />
                                    <ColHeader label="Rating" />
                                    <ColHeader label="Status" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {carriers.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Users className="h-12 w-12 text-muted-foreground/30" />
                                                <p>No carriers found</p>
                                                <Link href="/admin/carriers/create" className="text-[#00AEEF] hover:underline">
                                                    Add your first carrier
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    carriers.data.map((carrier, idx) => (
                                        <tr key={carrier.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {carriers.from + idx}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div>
                                                    <p className="text-sm font-semibold text-foreground">{carrier.company_name}</p>
                                                    <p className="text-xs text-muted-foreground">{carrier.contact_person}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {carrier.mc_number}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3" />
                                                    {carrier.city}, {carrier.state}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex flex-wrap gap-1">
                                                    {carrier.trailer_types.map(type => (
                                                        <TrailerTypeBadge key={type} type={type} />
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-medium text-foreground">
                                                {carrier.available_capacity}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                                                    <span className="text-sm font-medium">{carrier.rating || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={carrier.status} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link 
                                                        href={`/admin/carriers/${carrier.id}`} 
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" 
                                                        title="View Carrier Details"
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
                    {carriers.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{carriers.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{carriers.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{carriers.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: carriers.current_page === 1 },
                                    { icon: ChevronLeft, page: carriers.current_page - 1, disabled: carriers.current_page === 1 },
                                    { icon: ChevronRight, page: carriers.current_page + 1, disabled: carriers.current_page === carriers.last_page },
                                    { icon: ChevronsRight, page: carriers.last_page, disabled: carriers.current_page === carriers.last_page },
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