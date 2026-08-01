// resources/js/Pages/admin/customers/index.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    Users,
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
    UserCheck,
    UserX,
    Mail,
    Phone,
    Building,
    Briefcase,
    MoreHorizontal,
    Clock,
    CheckCircle,
    AlertCircle,
    UserCircle,
    Truck,      // ✅ Imported
    Truck as TruckIcon,  // Alternative if you want alias
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Customer = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    phone_secondary: string | null;
    company: string | null;
    type: string;
    type_label: string;
    status: string;
    status_label: string;
    status_color: string;
    address: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    notes: string | null;
    created_at: string;
    created_by?: { id: number; name: string } | null;
};

type Props = {
    customers: {
        data: Customer[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
    statuses: Record<string, string>;
    types: Record<string, string>;
    totalCount: number;
};

function StatusBadge({ status, label }: { status: string; label: string }) {
    const colors: Record<string, string> = {
        active: 'bg-green-100 text-green-700',
        inactive: 'bg-gray-100 text-gray-700',
        lead: 'bg-yellow-100 text-yellow-700',
        customer: 'bg-blue-100 text-blue-700',
        Listed: 'bg-indigo-100 text-indigo-700',
        Dispatch: 'bg-orange-100 text-orange-700',
        Pickup: 'bg-purple-100 text-purple-700',
        Delivered: 'bg-green-100 text-green-700',
        Cancel: 'bg-red-100 text-red-700',
    };
    
    const icons: Record<string, any> = {
        active: CheckCircle,
        inactive: Clock,
        lead: AlertCircle,
        customer: UserCheck,
        Listed: CheckCircle,
        Dispatch: Clock,
        Pickup: Truck,
        Delivered: CheckCircle,
        Cancel: AlertCircle,
    };
    
    const Icon = icons[status] || CheckCircle;
    
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
            <Icon className="h-3 w-3 mr-1" />
            {label}
        </span>
    );
}

function TypeBadge({ type }: { type: string }) {
    const colors: Record<string, string> = {
        individual: 'bg-blue-100 text-blue-700',
        business: 'bg-purple-100 text-purple-700',
    };
    
    const labels: Record<string, string> = {
        individual: 'Individual',
        business: 'Business',
    };
    
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[type] || 'bg-gray-100 text-gray-700'}`}>
            <Briefcase className="h-3 w-3 mr-1" />
            {labels[type] || type}
        </span>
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
    options: Record<string, string>;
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
                    {Object.entries(options).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

export default function CustomerIndex({ customers, filters, statuses, types, totalCount }: Props) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters?.status ?? '');
    const [typeFilter, setTypeFilter] = useState(filters?.type ?? '');
    const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);
    const [selectAll, setSelectAll] = useState(false);

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            status: statusFilter || undefined,
            type: typeFilter || undefined,
            ...params,
        };

        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/admin/customers', queryParams, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setStatusFilter('');
        setTypeFilter('');
        setSearch('');
        router.get('/admin/customers', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Are you sure you want to delete customer "${name}"?`)) {
            router.delete(`/admin/customers/${id}`);
        }
    };

    const handleBulkDelete = () => {
        if (selectedCustomers.length === 0) {
return;
}

        if (confirm(`Delete ${selectedCustomers.length} selected customers?`)) {
            router.post('/admin/customers/bulk-delete', { ids: selectedCustomers });
        }
    };

    const toggleStatus = (id: number) => {
        router.post(`/admin/customers/${id}/toggle-status`);
    };

    useEffect(() => {
        if (selectAll) {
            setSelectedCustomers(customers.data.map((c) => c.id));
        } else {
            setSelectedCustomers([]);
        }
    }, [selectAll]);

    return (
        <>
            <Head title="Customer Management" />
            <div className="flex flex-col gap-5 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Customers</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Users className="h-6 w-6 text-[#00AEEF]" />
                            Customers
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all customers {totalCount > 0 && `(${totalCount} total)`}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {selectedCustomers.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                Delete Selected ({selectedCustomers.length})
                            </button>
                        )}
                        <Link
                            href="/admin/customers/create"
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Plus className="h-4 w-4" /> Add Customer
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect
                        label="Status"
                        options={statuses}
                        value={statusFilter}
                        onChange={(v) => {
 setStatusFilter(v); applyFilter({ status: v, page: 1 }); 
}}
                    />
                    <FilterSelect
                        label="Type"
                        options={types}
                        value={typeFilter}
                        onChange={(v) => {
 setTypeFilter(v); applyFilter({ type: v, page: 1 }); 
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
                                    placeholder="Search customers..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52"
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
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Created</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-3">
                                                <Users className="h-12 w-12 text-muted-foreground/30" />
                                                <p className="text-lg font-medium">No customers found</p>
                                                <p className="text-sm">Try adjusting your filters or create a new customer</p>
                                                <Link
                                                    href="/admin/customers/create"
                                                    className="mt-2 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white"
                                                    style={{ background: '#00AEEF' }}
                                                >
                                                    <Plus className="h-4 w-4" /> Create Customer
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    customers.data.map((customer) => (
                                        <tr key={customer.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedCustomers.includes(customer.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedCustomers([...selectedCustomers, customer.id]);
                                                        } else {
                                                            setSelectedCustomers(selectedCustomers.filter((id) => id !== customer.id));
                                                        }
                                                    }}
                                                    className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF]"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00AEEF]/10 text-[#00AEEF] font-semibold">
                                                        {customer.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-foreground">{customer.name}</p>
                                                        {customer.city && customer.state && (
                                                            <p className="text-xs text-muted-foreground">
                                                                {customer.city}, {customer.state}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="space-y-0.5">
                                                    {customer.email && (
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Mail className="h-3 w-3" />
                                                            <span>{customer.email}</span>
                                                        </div>
                                                    )}
                                                    {customer.phone && (
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Phone className="h-3 w-3" />
                                                            <span>{customer.phone}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {customer.company || '—'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <TypeBadge type={customer.type} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={customer.status} label={customer.status_label} />
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {new Date(customer.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/customers/${customer.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <Link
                                                        href={`/admin/customers/${customer.id}/edit`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => toggleStatus(customer.id)}
                                                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${customer.status === 'active' ? 'border-yellow-200 text-yellow-500 hover:bg-yellow-50' : 'border-green-200 text-green-500 hover:bg-green-50'} transition-colors`}
                                                        title={customer.status === 'active' ? 'Deactivate' : 'Activate'}
                                                    >
                                                        {customer.status === 'active' ? (
                                                            <UserX className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <UserCheck className="h-3.5 w-3.5" />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(customer.id, customer.name)}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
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
                    {customers.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{customers.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{customers.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{customers.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: customers.current_page === 1 },
                                    { icon: ChevronLeft, page: customers.current_page - 1, disabled: customers.current_page === 1 },
                                    { icon: ChevronRight, page: customers.current_page + 1, disabled: customers.current_page === customers.last_page },
                                    { icon: ChevronsRight, page: customers.last_page, disabled: customers.current_page === customers.last_page },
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