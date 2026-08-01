// resources/js/Pages/admin/users/edit.tsx
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, X, User, Mail, Phone, Shield, MapPin, Lock } from 'lucide-react';

type Props = {
    user: {
        id: number;
        name: string;
        email: string;
        role: string;
        phone: string | null;
        address: string | null;
        city: string | null;
        state: string | null;
        zip: string | null;
        status: string;
        created_at: string;
    };
    roles: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
};

export default function EditUser({ user, roles, statuses }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        password: '',
        password_confirmation: '',
        role: user.role || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zip: user.zip || '',
        status: user.status || 'active',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/users/${user.id}`);
    };

    return (
        <>
            <Head title={`Edit User - ${user.name}`} />
            <div className="flex flex-col gap-5 p-6 max-w-4xl mx-auto">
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
                                    <span className="font-medium text-foreground"> Edit</span>
                                </p>
                                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Edit User: {user.name}
                                </h1>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/admin/users"
                            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <X className="h-4 w-4" /> Cancel
                        </Link>
                        <button
                            type="submit"
                            form="edit-user-form"
                            disabled={processing}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form id="edit-user-form" onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <h2 className="text-base font-bold text-foreground mb-5" style={{ color: '#00AEEF' }}>
                            User Information
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Name */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.name ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.email ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="john@example.com"
                                        required
                                    />
                                </div>
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            {/* Password (Optional on edit) */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    New Password
                                </label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.password ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="Leave blank to keep current"
                                    />
                                </div>
                                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.password_confirmation ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="Confirm new password"
                                    />
                                </div>
                                {errors.password_confirmation && <p className="mt-1 text-xs text-red-500">{errors.password_confirmation}</p>}
                            </div>

                            {/* Role */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Role <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Shield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <select
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.role ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 appearance-none`}
                                        required
                                    >
                                        <option value="">Select role...</option>
                                        {roles.map((role) => (
                                            <option key={role.value} value={role.value}>
                                                {role.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.role && <p className="mt-1 text-xs text-red-500">{errors.role}</p>}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="(555) 123-4567"
                                    />
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Status
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                >
                                    {statuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Address
                                </label>
                                <div className="relative">
                                    <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="123 Main St"
                                    />
                                </div>
                            </div>

                            {/* City, State, Zip */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    City
                                </label>
                                <input
                                    type="text"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="Los Angeles"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    State
                                </label>
                                <input
                                    type="text"
                                    value={data.state}
                                    onChange={(e) => setData('state', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="CA"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Zip Code
                                </label>
                                <input
                                    type="text"
                                    value={data.zip}
                                    onChange={(e) => setData('zip', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="90001"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href="/admin/users"
                            className="px-6 py-2.5 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                            {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}