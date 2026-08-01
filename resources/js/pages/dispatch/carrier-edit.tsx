// resources/js/Pages/dispatch/carriers/edit.tsx
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Save,
    X,
    User,
    Building2,
    Phone,
    Mail,
    MapPin,
    Calendar,
    Truck,
    Star,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    FileText,
    Hash,
    Loader2,
    Globe,
    Shield,
    Map,
    Package,
    Trash2,
    Eye,
    Info, // ✅ Added Info icon
    Clock,
} from 'lucide-react';

type Carrier = {
    id: number;
    company_name: string;
    mc_number: string;
    dot_number: string | null;
    contact_person: string;
    phone: string;
    email: string;
    address: string | null;
    city: string;
    state: string;
    zip: string | null;
    country: string | null;
    trailer_types: string[];
    operating_states: string[];
    insurance_expiry: string | null;
    current_location: string | null;
    current_route: string | null;
    available_capacity: number;
    rating: number;
    status: string;
    internal_notes: string | null;
    created_at: string;
    updated_at: string;
    created_by: { id: number; name: string } | null;
};

type Props = {
    carrier: Carrier;
    states: string[];
    trailerTypes: string[];
    statuses: string[];
    auth?: {
        user: any;
        role: string;
        isAdmin: boolean;
        isDispatcher: boolean;
    };
};

const US_STATES_FULL: Record<string, string> = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
    'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
    'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
    'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
    'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
    'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
    'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
    'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
    'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
    'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
    'WI': 'Wisconsin', 'WY': 'Wyoming'
};

function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <label className="mb-1.5 block text-sm font-medium text-gray-300">
            {children}
            {required && <span className="ml-0.5 text-red-400">*</span>}
        </label>
    );
}

function Input({ className = '', error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    return (
        <div>
            <input
                {...props}
                value={props.value ?? ''}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function Select({ children, className = '', error, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
    return (
        <div>
            <select
                {...props}
                value={props.value ?? ''}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            >
                {children}
            </select>
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function Textarea({ className = '', error, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
    return (
        <div>
            <textarea
                {...props}
                value={props.value ?? ''}
                rows={3}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-y disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function SectionCard({ title, icon: Icon, children, className = '', badge }: {
    title: string;
    icon?: any;
    children: React.ReactNode;
    className?: string;
    badge?: string | number;
}) {
    return (
        <div className={`rounded-2xl border border-gray-800 bg-black shadow-sm overflow-hidden transition-all hover:shadow-md hover:border-gray-700 ${className}`}>
            <div className="border-b border-gray-800 bg-black px-6 py-4">
                <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2.5 text-base font-bold text-gray-200">
                        {Icon && <Icon className="h-5 w-5 text-[#00AEEF]" />}
                        {title}
                    </h2>
                    {badge !== undefined && (
                        <span className="rounded-full bg-[#00AEEF]/10 px-3 py-1 text-xs font-semibold text-[#00AEEF]">
                            {badge}
                        </span>
                    )}
                </div>
            </div>
            <div className="p-6">{children}</div>
        </div>
    );
}

export default function EditCarrier({ carrier, states, trailerTypes, statuses, auth }: Props) {
    const [isDeleting, setIsDeleting] = useState(false);

    const { data, setData, put, processing, errors, clearErrors } = useForm({
        company_name: carrier.company_name || '',
        mc_number: carrier.mc_number || '',
        dot_number: carrier.dot_number || '',
        contact_person: carrier.contact_person || '',
        phone: carrier.phone || '',
        email: carrier.email || '',
        address: carrier.address || '',
        city: carrier.city || '',
        state: carrier.state || '',
        zip: carrier.zip || '',
        country: carrier.country || 'USA',
        trailer_types: carrier.trailer_types || [],
        operating_states: carrier.operating_states || [],
        insurance_expiry: carrier.insurance_expiry || '',
        current_location: carrier.current_location || '',
        current_route: carrier.current_route || '',
        available_capacity: carrier.available_capacity || 0,
        rating: carrier.rating || 0,
        status: carrier.status || 'active',
        internal_notes: carrier.internal_notes || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        if (type === 'checkbox') {
            if (name === 'trailer_types') {
                setData('trailer_types', checked
                    ? [...data.trailer_types, value]
                    : data.trailer_types.filter(t => t !== value)
                );
            } else if (name === 'operating_states') {
                setData('operating_states', checked
                    ? [...data.operating_states, value]
                    : data.operating_states.filter(s => s !== value)
                );
            }
        } else {
            setData(name as any, value);
        }

        if (errors[name]) {
            clearErrors(name);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/dispatch/carriers/${carrier.id}`);
    };

    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete carrier "${carrier.company_name}"?`)) {
            setIsDeleting(true);
            router.delete(`/dispatch/carriers/${carrier.id}`, {
                onSuccess: () => {
                    router.visit('/dispatch/carriers');
                },
                onError: () => {
                    setIsDeleting(false);
                },
            });
        }
    };

    const handleView = () => {
        router.visit(`/dispatch/carriers/${carrier.id}`);
    };

    const availableStates = states && states.length > 0 ? states : Object.keys(US_STATES_FULL);

    return (
        <>
            <Head title={`Edit Carrier - ${carrier.company_name}`} />
            <div className="min-h-screen bg-black p-6">
                <div className="max-w-5xl mx-auto space-y-6">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black rounded-2xl border border-gray-800 p-6 shadow-lg">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                <Link href="/dispatch/carriers" className="hover:text-gray-300 transition-colors">
                                    Carriers
                                </Link>
                                <span>/</span>
                                <Link href={`/dispatch/carriers/${carrier.id}`} className="hover:text-gray-300 transition-colors">
                                    {carrier.company_name}
                                </Link>
                                <span>/</span>
                                <span className="font-medium text-gray-300">Edit</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                                    Edit {carrier.company_name}
                                </h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
                            <button
                                onClick={handleView}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all"
                            >
                                <Eye className="h-4 w-4" />
                                View
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-700 bg-black px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-900/20 transition-all disabled:opacity-50"
                            >
                                {isDeleting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="h-4 w-4" />
                                )}
                                Delete
                            </button>
                            <Link
                                href="/dispatch/carriers"
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all"
                            >
                                <X className="h-4 w-4" /> Cancel
                            </Link>
                            <button
                                type="submit"
                                form="edit-carrier-form"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                                style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                            >
                                <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>

                    {/* Display validation errors */}
                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-xl border border-red-800 bg-red-950/20 p-4">
                            <h3 className="text-sm font-semibold text-red-400 flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                Please fix the following errors:
                            </h3>
                            <ul className="mt-2 list-disc pl-5 text-sm text-red-300">
                                {Object.entries(errors).map(([key, value]) => (
                                    <li key={key}>{value}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Form */}
                    <form id="edit-carrier-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Company Information */}
                        <SectionCard title="Company Information" icon={Building2}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <FormLabel required>Company Name</FormLabel>
                                    <Input
                                        name="company_name"
                                        value={data.company_name}
                                        onChange={handleChange}
                                        placeholder="e.g. Fast Freight Inc."
                                        error={errors.company_name}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>MC Number</FormLabel>
                                    <Input
                                        name="mc_number"
                                        value={data.mc_number}
                                        onChange={handleChange}
                                        placeholder="MC-123456"
                                        error={errors.mc_number}
                                    />
                                </div>
                                <div>
                                    <FormLabel>DOT Number</FormLabel>
                                    <Input
                                        name="dot_number"
                                        value={data.dot_number}
                                        onChange={handleChange}
                                        placeholder="DOT-789012"
                                        error={errors.dot_number}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>Contact Person</FormLabel>
                                    <Input
                                        name="contact_person"
                                        value={data.contact_person}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                        error={errors.contact_person}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>Phone</FormLabel>
                                    <Input
                                        name="phone"
                                        value={data.phone}
                                        onChange={handleChange}
                                        placeholder="(555) 123-4567"
                                        error={errors.phone}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>Email</FormLabel>
                                    <Input
                                        name="email"
                                        type="email"
                                        value={data.email}
                                        onChange={handleChange}
                                        placeholder="info@company.com"
                                        error={errors.email}
                                    />
                                </div>
                            </div>
                        </SectionCard>

                        {/* Address */}
                        <SectionCard title="Address" icon={MapPin}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <FormLabel>Street Address</FormLabel>
                                    <Input
                                        name="address"
                                        value={data.address}
                                        onChange={handleChange}
                                        placeholder="123 Main St"
                                        error={errors.address}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>City</FormLabel>
                                    <Input
                                        name="city"
                                        value={data.city}
                                        onChange={handleChange}
                                        placeholder="Los Angeles"
                                        error={errors.city}
                                    />
                                </div>
                                <div>
                                    <FormLabel required>State</FormLabel>
                                    <Select
                                        name="state"
                                        value={data.state}
                                        onChange={handleChange}
                                        error={errors.state}
                                    >
                                        <option value="">Select State...</option>
                                        {availableStates.map(state => (
                                            <option key={state} value={state}>
                                                {state} - {US_STATES_FULL[state] || state}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel>Zip Code</FormLabel>
                                    <Input
                                        name="zip"
                                        value={data.zip}
                                        onChange={handleChange}
                                        placeholder="90001"
                                        error={errors.zip}
                                    />
                                </div>
                                <div>
                                    <FormLabel>Country</FormLabel>
                                    <Input
                                        name="country"
                                        value={data.country}
                                        onChange={handleChange}
                                        placeholder="USA"
                                        error={errors.country}
                                    />
                                </div>
                            </div>
                        </SectionCard>

                        {/* Service Details */}
                        <SectionCard title="Service Details" icon={Truck}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <FormLabel required>Trailer Types</FormLabel>
                                    <div className="flex flex-wrap gap-4">
                                        {trailerTypes.map(type => {
                                            const labels: Record<string, string> = {
                                                'open': 'Open',
                                                'enclosed': 'Enclosed',
                                                'tow_away': 'Tow Away',
                                                'flatbed': 'Flatbed',
                                                'refrigerated': 'Refrigerated',
                                                'dry_van': 'Dry Van',
                                            };

                                            return (
                                                <label key={type} className="flex items-center gap-1.5 text-sm cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="trailer_types"
                                                        value={type}
                                                        checked={data.trailer_types.includes(type)}
                                                        onChange={handleChange}
                                                        className="rounded border-gray-700 bg-black text-[#00AEEF] focus:ring-[#00AEEF]"
                                                    />
                                                    <span className="text-gray-300">{labels[type] || type.replace('_', ' ').toUpperCase()}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    {errors.trailer_types && <p className="mt-1 text-xs text-red-400">{errors.trailer_types}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <FormLabel>Operating States</FormLabel>
                                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-gray-700 rounded-lg">
                                        {availableStates.map(state => (
                                            <label key={state} className="flex items-center gap-1 text-xs cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name="operating_states"
                                                    value={state}
                                                    checked={data.operating_states.includes(state)}
                                                    onChange={handleChange}
                                                    className="rounded border-gray-700 bg-black text-[#00AEEF] focus:ring-[#00AEEF]"
                                                />
                                                <span className="text-gray-300">{state}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Select states where carrier operates</p>
                                </div>
                            </div>
                        </SectionCard>

                        {/* Status & Additional Info */}
                        <SectionCard title="Status & Additional Info" icon={Info}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <FormLabel required>Status</FormLabel>
                                    <Select
                                        name="status"
                                        value={data.status}
                                        onChange={handleChange}
                                        error={errors.status}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="suspended">Suspended</option>
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel>Insurance Expiry</FormLabel>
                                    <Input
                                        type="date"
                                        name="insurance_expiry"
                                        value={data.insurance_expiry}
                                        onChange={handleChange}
                                        error={errors.insurance_expiry}
                                    />
                                </div>
                                <div>
                                    <FormLabel>Available Capacity</FormLabel>
                                    <Input
                                        type="number"
                                        name="available_capacity"
                                        value={data.available_capacity}
                                        onChange={handleChange}
                                        placeholder="0"
                                        min="0"
                                        error={errors.available_capacity}
                                    />
                                </div>
                                <div>
                                    <FormLabel>Rating (0-5)</FormLabel>
                                    <Input
                                        type="number"
                                        name="rating"
                                        value={data.rating}
                                        onChange={handleChange}
                                        placeholder="0"
                                        min="0"
                                        max="5"
                                        step="0.1"
                                        error={errors.rating}
                                    />
                                </div>
                                <div>
                                    <FormLabel>Current Location</FormLabel>
                                    <Input
                                        name="current_location"
                                        value={data.current_location}
                                        onChange={handleChange}
                                        placeholder="e.g. Chicago, IL"
                                        error={errors.current_location}
                                    />
                                </div>
                                <div>
                                    <FormLabel>Current Route</FormLabel>
                                    <Input
                                        name="current_route"
                                        value={data.current_route}
                                        onChange={handleChange}
                                        placeholder="e.g. I-95 North"
                                        error={errors.current_route}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <FormLabel>Internal Notes</FormLabel>
                                    <Textarea
                                        name="internal_notes"
                                        value={data.internal_notes}
                                        onChange={handleChange}
                                        placeholder="Any additional notes..."
                                        error={errors.internal_notes}
                                    />
                                </div>
                            </div>
                        </SectionCard>

                        {/* Form Actions */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-gray-800">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Clock className="h-4 w-4" />
                                <span>Last updated: {new Date(carrier.updated_at).toLocaleString()}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                                <Link
                                    href={`/dispatch/carriers/${carrier.id}`}
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-900 transition-all text-sm font-medium text-gray-300"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Back to Carrier
                                </Link>
                                <Link
                                    href="/dispatch/carriers"
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-900 transition-all text-sm font-medium text-gray-300"
                                >
                                    <X className="h-4 w-4" />
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:scale-[1.02] shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50 disabled:opacity-50 disabled:hover:scale-100"
                                    style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                                >
                                    <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body {
                        background: white !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-break {
                        page-break-before: always;
                    }
                }
            `}</style>
        </>
    );
}