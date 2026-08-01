import { Head, Link, router } from '@inertiajs/react';
import {
    Ship,
    Search,
    Plus,
    Eye,
    Edit,
    Trash2,
    User as UserIcon,
    MapPin,
    Calendar,
    DollarSign,
    FileText,
    CheckCircle,
    Clock,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    Filter,
    X,
    UserCog,
} from 'lucide-react';
import { useState } from 'react';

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
    salesAgents: { id: number; name: string; email: string }[];
    states: string[];
    categories: string[];
    statuses: string[];
};

const statusStyles: Record<string, { bg: string; color: string; icon: any }> = {
    'New': { bg: '#eff6ff', color: '#3b82f6', icon: FileText },
    'Assigned': { bg: '#fef3c7', color: '#d97706', icon: UserIcon },
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Clock },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['New'];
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

function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

// ✅ FIXED: FilterSelect with proper value handling
function FilterSelect({ 
    label, 
    options, 
    value, 
    onChange, 
    placeholder = "All",
    optionValueKey = "id",
    optionLabelKey = "name"
}: { 
    label: string; 
    options: string[] | { id: number | string; name: string; email?: string }[]; 
    value: string; 
    onChange: (val: string) => void;
    placeholder?: string;
    optionValueKey?: string;
    optionLabelKey?: string;
}) {
    // Check if options are objects or strings
    const isObjectArray = options.length > 0 && typeof options[0] === 'object';
    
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
                        // For object arrays like salesAgents
                        (options as { id: number | string; name: string; email?: string }[]).map((item) => (
                            <option key={item.id} value={String(item.id)}>
                                {item.name}
                            </option>
                        ))
                    ) : (
                        // For string arrays like statuses, categories, states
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

export default function UshipLeads({ leads, filters, totalCount, salesAgents, states, categories, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [salesAgentFilter, setSalesAgentFilter] = useState(filters.sales_agent_id ?? '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category ?? '');
    const [pickupStateFilter, setPickupStateFilter] = useState(filters.pickup_state ?? '');
    const [deliveryStateFilter, setDeliveryStateFilter] = useState(filters.delivery_state ?? '');

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            sales_agent_id: salesAgentFilter || undefined,
            category: categoryFilter || undefined,
            pickup_state: pickupStateFilter || undefined,
            delivery_state: deliveryStateFilter || undefined,
            ...params
        };
        
        // Remove undefined values
        Object.keys(queryParams).forEach(key => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/uship/leads', queryParams, {
            preserveState: true, 
            replace: true,
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        const setters: Record<string, (v: string) => void> = {
            status: setStatusFilter,
            sales_agent_id: setSalesAgentFilter,
            category: setCategoryFilter,
            pickup_state: setPickupStateFilter,
            delivery_state: setDeliveryStateFilter,
        };

        if (setters[key]) {
            setters[key](value);
            applyFilter({ [key]: value || undefined, page: 1 });
        }
    };

    const clearFilters = () => {
        setStatusFilter('');
        setSalesAgentFilter('');
        setCategoryFilter('');
        setPickupStateFilter('');
        setDeliveryStateFilter('');
        setSearch('');
        router.get('/uship/leads', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number, customerName: string) => {
        if (confirm(`Are you sure you want to delete lead for "${customerName}"?`)) {
            router.delete(`/uship/leads/${id}`);
        }
    };

    // Get unique states for pickup and delivery
    const allStates = [...new Set([...states, ...leads.data.map(l => l.pickup_state), ...leads.data.map(l => l.delivery_state)])].filter(Boolean).sort();

    return (
        <>
            <Head title="UShip Leads" />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / UShip / <span className="font-medium text-foreground">Leads</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">UShip Leads</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all UShip leads and assignments
                        </p>
                    </div>
                    <Link
                        href="/uship/leads/create"
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> New Lead
                    </Link>
                </div>

                {/* Filters - Dynamic */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect 
                        label="Status" 
                        options={statuses || ['New', 'Assigned', 'In Progress', 'Completed', 'Cancelled']}
                        value={statusFilter}
                        onChange={(v) => handleFilterChange('status', v)}
                    />
                    <FilterSelect 
                        label="Sales Agent" 
                        options={salesAgents}
                        value={salesAgentFilter}
                        onChange={(v) => handleFilterChange('sales_agent_id', v)}
                        placeholder="All Agents"
                    />
                    <FilterSelect 
                        label="Category" 
                        options={categories?.length > 0 ? categories : ['Cars', 'Motorcycle', 'Boat', 'RV']}
                        value={categoryFilter}
                        onChange={(v) => handleFilterChange('category', v)}
                    />
                    <FilterSelect 
                        label="Pickup State" 
                        options={allStates}
                        value={pickupStateFilter}
                        onChange={(v) => handleFilterChange('pickup_state', v)}
                    />
                    <FilterSelect 
                        label="Delivery State" 
                        options={allStates}
                        value={deliveryStateFilter}
                        onChange={(v) => handleFilterChange('delivery_state', v)}
                    />
                    <button 
                        onClick={clearFilters}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Active Filters Display */}
                {(statusFilter || salesAgentFilter || categoryFilter || pickupStateFilter || deliveryStateFilter || search) && (
                    <div className="flex flex-wrap items-center gap-2 px-4 py-2 rounded-lg bg-muted/50">
                        <span className="text-xs font-medium text-muted-foreground">Active Filters:</span>
                        {statusFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs">
                                Status: {statusFilter}
                                <button onClick={() => handleFilterChange('status', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {salesAgentFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs">
                                Agent: {salesAgents.find(a => String(a.id) === salesAgentFilter)?.name || salesAgentFilter}
                                <button onClick={() => handleFilterChange('sales_agent_id', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {categoryFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs">
                                Category: {categoryFilter}
                                <button onClick={() => handleFilterChange('category', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {pickupStateFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs">
                                Pickup: {pickupStateFilter}
                                <button onClick={() => handleFilterChange('pickup_state', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {deliveryStateFilter && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs">
                                Delivery: {deliveryStateFilter}
                                <button onClick={() => handleFilterChange('delivery_state', '')} className="hover:text-red-500">
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {search && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs">
                                Search: {search}
                                <button onClick={() => {
 setSearch(''); applyFilter({ search: '', page: 1 }); 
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
 const v = Number(e.target.value); setPerPage(v); applyFilter({ per_page: v, page: 1 }); 
}}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                            <span className="ml-2 text-xs text-muted-foreground">
                                (Total: {totalCount} leads)
                            </span>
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
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">ID</th>
                                    <ColHeader label="Pickup" />
                                    <ColHeader label="Delivery" />
                                    <ColHeader label="Category" />
                                    <ColHeader label="Vehicle" />
                                    <ColHeader label="Assigned Agent" />
                                    <ColHeader label="Status" />
                                    <ColHeader label="Created" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Ship className="h-12 w-12 text-muted-foreground/30" />
                                                <p>No leads found</p>
                                                <Link 
                                                    href="/uship/leads/create"
                                                    className="text-primary hover:underline text-sm"
                                                >
                                                    Create your first lead
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    leads.data.map((lead, idx) => (
                                        <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm font-semibold text-foreground">
                                                #{lead.id}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {lead.pickup_city}, {lead.pickup_state}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {lead.delivery_city}, {lead.delivery_state}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {lead.category || 'N/A'}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {lead.year} {lead.make} {lead.model}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {lead.sales_agent?.name || 'Unassigned'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={lead.status} />
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                {new Date(lead.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link 
                                                        href={`/uship/leads/${lead.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <Link 
                                                        href={`/uship/leads/${lead.id}/edit`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(lead.id, lead.customer_name)}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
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