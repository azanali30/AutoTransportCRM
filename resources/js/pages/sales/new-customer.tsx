import { Head, useForm, Link } from '@inertiajs/react';
import { ChevronLeft, Save, X, User, Phone, Mail, Building2, UserCircle } from 'lucide-react';

type Props = {
    statuses: string[];
};

export default function NewCustomer({ statuses }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        type: '',
        company: '',
        phone: '',
        phone_secondary: '',
        email: '',
        status: 'Listed',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/sales/leads');
    };

    return (
        <>
            <Head title="New Customer" />
            <div className="flex flex-col gap-5 p-6 max-w-3xl mx-auto">

                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/sales/leads" className="text-muted-foreground hover:text-foreground transition-colors">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Customers / <span className="font-medium text-foreground">New Customer</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">New Customer</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Add a new customer to the system
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Customer Information */}
                    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                        <div className="border-b border-border px-5 py-3.5 bg-muted/20 flex items-center gap-2">
                            <UserCircle className="h-4 w-4 text-[#00AEEF]" />
                            <h2 className="text-sm font-semibold text-foreground">Customer Information</h2>
                        </div>
                        <div className="px-5 py-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-foreground">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            placeholder="Enter customer name"
                                            required
                                        />
                                    </div>
                                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-foreground">
                                        Type <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    >
                                        <option value="">Select Type</option>
                                        <option value="Individual">Individual</option>
                                        <option value="Business">Business</option>
                                        <option value="Dealer">Dealer</option>
                                        <option value="Broker">Broker</option>
                                    </select>
                                    {errors.type && <p className="text-xs text-red-500">{errors.type}</p>}
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Company
                                </label>
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={data.company}
                                        onChange={(e) => setData('company', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="Company name (optional)"
                                    />
                                </div>
                                {errors.company && <p className="text-xs text-red-500">{errors.company}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-foreground">
                                        Phone (Primary)
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <input
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            placeholder="+1 (555) 555-5555 (optional)"
                                        />
                                    </div>
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-foreground">
                                        Phone (Secondary)
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <input
                                            type="tel"
                                            value={data.phone_secondary}
                                            onChange={(e) => setData('phone_secondary', e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            placeholder="+1 (555) 555-5555 (optional)"
                                        />
                                    </div>
                                    {errors.phone_secondary && <p className="text-xs text-red-500">{errors.phone_secondary}</p>}
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Email
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="customer@example.com (optional)"
                                    />
                                </div>
                                {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Status <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    required
                                >
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                                {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href="/sales/leads"
                            className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="reset"
                            onClick={() => reset()}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex items-center gap-2"
                        >
                            <X className="h-4 w-4" /> Reset
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-70"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className="h-4 w-4" />
                            {processing ? 'Creating...' : 'Create Customer'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}