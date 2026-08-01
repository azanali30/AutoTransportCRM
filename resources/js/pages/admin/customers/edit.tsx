// resources/js/Pages/admin/customers/edit.tsx
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, X, User, Mail, Phone, Building, MapPin, Briefcase, UserCircle } from 'lucide-react';

type Customer = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    phone_secondary: string | null;
    company: string | null;
    type: string;
    status: string;
    address: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    notes: string | null;
    created_at: string;
};

type Props = {
    customer: Customer;
    statuses: string[];
    types: string[];
};

export default function EditCustomer({ customer, statuses, types }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        phone_secondary: customer.phone_secondary || '',
        company: customer.company || '',
        type: customer.type || 'individual',
        status: customer.status || 'active',
        address: customer.address || '',
        city: customer.city || '',
        state: customer.state || '',
        zip: customer.zip || '',
        notes: customer.notes || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/customers/${customer.id}`);
    };

    return (
        <>
            <Head title={`Edit Customer - ${customer.name}`} />
            <div className="flex flex-col gap-5 p-6 max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin/customers"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <p className="text-xs text-muted-foreground mb-0.5">
                                    Home / Admin / <Link href="/admin/customers" className="hover:text-foreground">Customers</Link> / 
                                    <span className="font-medium text-foreground"> Edit</span>
                                </p>
                                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Edit Customer: {customer.name}
                                </h1>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/admin/customers"
                            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <X className="h-4 w-4" /> Cancel
                        </Link>
                        <button
                            type="submit"
                            form="edit-customer-form"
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
                <form id="edit-customer-form" onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <h2 className="text-base font-bold text-foreground mb-5" style={{ color: '#00AEEF' }}>
                            Customer Information
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Name */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Customer Name <span className="text-red-500">*</span>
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
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.email ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="john@example.com"
                                    />
                                </div>
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            {/* Primary Phone */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Primary Phone
                                </label>
                                <div className="relative">
                                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.phone ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="(555) 123-4567"
                                    />
                                </div>
                                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                            </div>

                            {/* Secondary Phone */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Secondary Phone
                                </label>
                                <div className="relative">
                                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.phone_secondary}
                                        onChange={(e) => setData('phone_secondary', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.phone_secondary ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="(555) 987-6543"
                                    />
                                </div>
                                {errors.phone_secondary && <p className="mt-1 text-xs text-red-500">{errors.phone_secondary}</p>}
                            </div>

                            {/* Company */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Company
                                </label>
                                <div className="relative">
                                    <Building className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.company}
                                        onChange={(e) => setData('company', e.target.value)}
                                        className={`w-full rounded-lg border ${errors.company ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="Company Name"
                                    />
                                </div>
                                {errors.company && <p className="mt-1 text-xs text-red-500">{errors.company}</p>}
                            </div>

                            {/* Type */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Customer Type
                                </label>
                                <div className="relative">
                                    <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 appearance-none"
                                    >
                                        {types.map((type) => (
                                            <option key={type} value={type}>
                                                {type.charAt(0).toUpperCase() + type.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.type && <p className="mt-1 text-xs text-red-500">{errors.type}</p>}
                            </div>

                            {/* Status */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Status
                                </label>
                                <div className="relative">
                                    <UserCircle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 appearance-none"
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.charAt(0).toUpperCase() + status.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.status && <p className="mt-1 text-xs text-red-500">{errors.status}</p>}
                            </div>

                            

                            

                            

                            

                            {/* Notes */}
                            <div className="md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Notes
                                </label>
                                <textarea
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                    className={`w-full rounded-lg border ${errors.notes ? 'border-red-500' : 'border-border'} bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-y`}
                                    placeholder="Additional notes about the customer..."
                                />
                                {errors.notes && <p className="mt-1 text-xs text-red-500">{errors.notes}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href="/admin/customers"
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