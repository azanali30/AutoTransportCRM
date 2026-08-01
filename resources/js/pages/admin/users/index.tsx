// resources/js/Pages/admin/users/index.tsx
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
    Shield,
    MoreHorizontal,
    Clock,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';
import { useState, useEffect } from 'react';

// ✅ Define User type
type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    role_label: string;
    status: string;
    status_label: string;
    status_color: string;
    phone: string | null;
    avatar: string;
    created_at: string;
    created_by?: { id: number; name: string } | null;
};

type Props = {
    users: {
        data: User[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
    roles: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
    totalCount: number;
};

function StatusBadge({ status, label }: { status: string; label: string }) {
    const colors: Record<string, string> = {
        active: 'bg-green-100 text-green-700',
        inactive: 'bg-gray-100 text-gray-700',
        suspended: 'bg-red-100 text-red-700',
    };
    
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
            {status === 'active' ? <CheckCircle className="h-3 w-3 mr-1" /> : 
             status === 'inactive' ? <Clock className="h-3 w-3 mr-1" /> :
             <AlertCircle className="h-3 w-3 mr-1" />}
            {label}
        </span>
    );
}

function RoleBadge({ role }: { role: string }) {
    const colors: Record<string, string> = {
        admin: 'bg-purple-100 text-purple-700',
        sales_agent: 'bg-blue-100 text-blue-700',
        dispatcher: 'bg-orange-100 text-orange-700',
        uship_agent: 'bg-cyan-100 text-cyan-700',
    };
    
    const labels: Record<string, string> = {
        admin: 'Admin',
        sales_agent: 'Sales Agent',
        dispatcher: 'Dispatcher',
        uship_agent: 'UShip Agent',
    };
    
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[role] || 'bg-gray-100 text-gray-700'}`}>
            <Shield className="h-3 w-3 mr-1" />
            {labels[role] || role}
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
    options: { value: string; label: string }[];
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
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

export default function UserIndex({ users, filters, roles, statuses, totalCount }: Props) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);
    const [roleFilter, setRoleFilter] = useState(filters?.role ?? '');
    const [statusFilter, setStatusFilter] = useState(filters?.status ?? '');
    const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
    const [selectAll, setSelectAll] = useState(false);

    const applyFilter = (params: object = {}) => {
        const queryParams: Record<string, any> = {
            search: search || undefined,
            per_page: perPage,
            role: roleFilter || undefined,
            status: statusFilter || undefined,
            ...params,
        };

        Object.keys(queryParams).forEach((key) => {
            if (queryParams[key] === undefined || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        router.get('/admin/users', queryParams, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setRoleFilter('');
        setStatusFilter('');
        setSearch('');
        router.get('/admin/users', { per_page: perPage }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Are you sure you want to delete user "${name}"?`)) {
            router.delete(`/admin/users/${id}`);
        }
    };

    const handleBulkDelete = () => {
        if (selectedUsers.length === 0) {
return;
}

        if (confirm(`Delete ${selectedUsers.length} selected users?`)) {
            router.post('/admin/users/bulk-delete', { ids: selectedUsers });
        }
    };

    const toggleStatus = (id: number) => {
        router.post(`/admin/users/${id}/toggle-status`);
    };

    useEffect(() => {
        if (selectAll) {
            setSelectedUsers(users.data.map((u) => u.id));
        } else {
            setSelectedUsers([]);
        }
    }, [selectAll]);

    return (
        <>
            <Head title="User Management" />
            <div className="flex flex-col gap-5 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / <span className="font-medium text-foreground">Users</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Users className="h-6 w-6 text-[#00AEEF]" />
                            Users
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all system users {totalCount > 0 && `(${totalCount} total)`}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {selectedUsers.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                Delete Selected ({selectedUsers.length})
                            </button>
                        )}
                        <Link
                            href="/admin/users/create"
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Plus className="h-4 w-4" /> Add User
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect
                        label="Role"
                        options={roles}
                        value={roleFilter}
                        onChange={(v) => {
 setRoleFilter(v); applyFilter({ role: v, page: 1 }); 
}}
                    />
                    <FilterSelect
                        label="Status"
                        options={statuses}
                        value={statusFilter}
                        onChange={(v) => {
 setStatusFilter(v); applyFilter({ status: v, page: 1 }); 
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
                                    placeholder="Search users..."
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
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">User</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Role</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Created</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-3">
                                                <Users className="h-12 w-12 text-muted-foreground/30" />
                                                <p className="text-lg font-medium">No users found</p>
                                                <p className="text-sm">Try adjusting your filters or create a new user</p>
                                                <Link
                                                    href="/admin/users/create"
                                                    className="mt-2 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white"
                                                    style={{ background: '#00AEEF' }}
                                                >
                                                    <Plus className="h-4 w-4" /> Create User
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((user) => (
                                        <tr key={user.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedUsers.includes(user.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedUsers([...selectedUsers, user.id]);
                                                        } else {
                                                            setSelectedUsers(selectedUsers.filter((id) => id !== user.id));
                                                        }
                                                    }}
                                                    className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF]"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.name}
                                                        className="h-9 w-9 rounded-full"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-medium text-foreground">{user.name}</p>
                                                        {user.phone && (
                                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                                <Phone className="h-3 w-3" /> {user.phone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-sm text-foreground">{user.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <RoleBadge role={user.role} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={user.status} label={user.status_label} />
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/users/${user.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <Link
                                                        href={`/admin/users/${user.id}/edit`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                    </Link>
                                                    {user.id !== 1 && (
                                                        <>
                                                            <button
                                                                onClick={() => toggleStatus(user.id)}
                                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${user.status === 'active' ? 'border-yellow-200 text-yellow-500 hover:bg-yellow-50' : 'border-green-200 text-green-500 hover:bg-green-50'} transition-colors`}
                                                                title={user.status === 'active' ? 'Suspend' : 'Activate'}
                                                            >
                                                                {user.status === 'active' ? (
                                                                    <UserX className="h-3.5 w-3.5" />
                                                                ) : (
                                                                    <UserCheck className="h-3.5 w-3.5" />
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(user.id, user.name)}
                                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.total > 0 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{users.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{users.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{users.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                {[
                                    { icon: ChevronsLeft, page: 1, disabled: users.current_page === 1 },
                                    { icon: ChevronLeft, page: users.current_page - 1, disabled: users.current_page === 1 },
                                    { icon: ChevronRight, page: users.current_page + 1, disabled: users.current_page === users.last_page },
                                    { icon: ChevronsRight, page: users.last_page, disabled: users.current_page === users.last_page },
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