// resources/js/Pages/admin/users/show.tsx
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Trash2, Mail, Phone, Shield, MapPin, Calendar, User as UserIcon, Building, Clock, CheckCircle, AlertCircle } from 'lucide-react';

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
    address: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    avatar: string;
    created_at: string;
    created_by?: { id: number; name: string } | null;
    bookings?: any[];
};

type Props = {
    user: User;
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

function InfoRow({ label, value, icon: Icon }: { label: string; value: string | null; icon?: any }) {
    if (!value) {
return null;
}

    return (
        <div className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
            {Icon && <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />}
            <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-foreground">{value}</p>
            </div>
        </div>
    );
}

export default function ShowUser({ user }: Props) {
    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
            router.delete(`/admin/users/${user.id}`);
        }
    };

    const toggleStatus = () => {
        router.post(`/admin/users/${user.id}/toggle-status`);
    };

    return (
        <>
            <Head title={`User - ${user.name}`} />
            <div className="flex flex-col gap-5 p-6 max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin/users"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <p className="text-xs text-muted-foreground mb-0.5">
                                    Home / Admin / <Link href="/admin/users" className="hover:text-foreground">Users</Link> / 
                                    <span className="font-medium text-foreground"> {user.name}</span>
                                </p>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                        {user.name}
                                    </h1>
                                    <StatusBadge status={user.status} label={user.status_label} />
                                    <RoleBadge role={user.role} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleStatus}
                            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border ${user.status === 'active' ? 'border-yellow-200 text-yellow-500 hover:bg-yellow-50' : 'border-green-200 text-green-500 hover:bg-green-50'} transition-colors`}
                        >
                            {user.status === 'active' ? (
                                <>
                                    <Clock className="h-4 w-4" /> Suspend
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="h-4 w-4" /> Activate
                                </>
                            )}
                        </button>
                        <Link
                            href={`/admin/users/${user.id}/edit`}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Edit className="h-4 w-4" /> Edit
                        </Link>
                        {user.id !== 1 && (
                            <button
                                onClick={handleDelete}
                                className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" /> Delete
                            </button>
                        )}
                    </div>
                </div>

                {/* User Profile */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Profile */}
                    <div className="lg:col-span-1">
                        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm text-center">
                            <img
                                src={user.avatar}
                                alt={user.name}
                                className="h-24 w-24 rounded-full mx-auto mb-4"
                            />
                            <h2 className="text-lg font-bold text-foreground">{user.name}</h2>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <div className="mt-4 flex justify-center gap-2">
                                <StatusBadge status={user.status} label={user.status_label} />
                                <RoleBadge role={user.role} />
                            </div>
                            {user.created_by && (
                                <p className="text-xs text-muted-foreground mt-4">
                                    Created by: {user.created_by.name}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                                Joined: {new Date(user.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="lg:col-span-2">
                        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                                User Details
                            </h3>

                            <div className="space-y-0.5">
                                <InfoRow label="Full Name" value={user.name} icon={UserIcon} />
                                <InfoRow label="Email Address" value={user.email} icon={Mail} />
                                <InfoRow label="Phone Number" value={user.phone} icon={Phone} />
                                <InfoRow label="Role" value={user.role_label} icon={Shield} />
                                <InfoRow label="Status" value={user.status_label} icon={CheckCircle} />
                                <InfoRow label="Address" value={user.address} icon={MapPin} />
                                <InfoRow label="City" value={user.city} icon={Building} />
                                <InfoRow label="State" value={user.state} icon={MapPin} />
                                <InfoRow label="Zip Code" value={user.zip} icon={Building} />
                                <InfoRow label="Created At" value={new Date(user.created_at).toLocaleString()} icon={Calendar} />
                            </div>
                        </div>

                        {/* Recent Bookings */}
                        {user.bookings && user.bookings.length > 0 && (
                            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm mt-6">
                                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
                                    Recent Bookings
                                </h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border">
                                                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Reference</th>
                                                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Status</th>
                                                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {user.bookings.map((booking) => (
                                                <tr key={booking.id} className="border-b border-border/50 hover:bg-muted/20">
                                                    <td className="py-2 px-3 font-medium text-[#00AEEF]">
                                                        <Link href={`/admin/bookings/${booking.id}`} className="hover:underline">
                                                            {booking.reference}
                                                        </Link>
                                                    </td>
                                                    <td className="py-2 px-3">
                                                        <StatusBadge status={booking.request_status} label={booking.request_status} />
                                                    </td>
                                                    <td className="py-2 px-3 text-muted-foreground">
                                                        {new Date(booking.created_at).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}