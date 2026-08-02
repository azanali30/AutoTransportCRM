// resources/js/Pages/dispatch/carriers.tsx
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
    MapPin,
    Truck,
    Phone,
    Mail,
    Star,
    CheckCircle,
    AlertCircle,
    Clock,
    Building2,
    Loader2,
    Calendar,
    FileText,
    User,
    Building,
    Hash,
    Map,
} from 'lucide-react';
import { useState, useEffect } from 'react';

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
    totalCount: number;
    states: string[];
    trailerTypes: string[];
    statuses: string[];
};

// ✅ US States List
const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

// ✅ Full US State Names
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

function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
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

// ── Add Carrier Modal Component ──────────────────────────────
function AddCarrierModal({ isOpen, onClose, onSuccess, states, trailerTypes }: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    states: string[];
    trailerTypes: string[];
}) {
    const availableStates = states && states.length > 0 ? states : US_STATES;
    
    const [operatingStateSearch, setOperatingStateSearch] = useState('');
    
    const [form, setForm] = useState({
        company_name: '',
        mc_number: '',
        dot_number: '',
        contact_person: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: 'USA',
        trailer_types: [] as string[],
        insurance_expiry: '',
        operating_states: [] as string[],
        current_location: '',
        current_route: '',
        available_capacity: '0',
        rating: '0',
        status: 'active',
        internal_notes: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setForm({
                company_name: '',
                mc_number: '',
                dot_number: '',
                contact_person: '',
                phone: '',
                email: '',
                address: '',
                city: '',
                state: '',
                zip: '',
                country: 'USA',
                trailer_types: [],
                insurance_expiry: '',
                operating_states: [],
                current_location: '',
                current_route: '',
                available_capacity: '0',
                rating: '0',
                status: 'active',
                internal_notes: '',
            });
            setOperatingStateSearch('');
            setErrors({});
        }
    }, [isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        if (type === 'checkbox') {
            if (name === 'trailer_types') {
                setForm(prev => ({
                    ...prev,
                    trailer_types: checked 
                        ? [...prev.trailer_types, value]
                        : prev.trailer_types.filter(t => t !== value)
                }));
            } else if (name === 'operating_states') {
                setForm(prev => ({
                    ...prev,
                    operating_states: checked 
                        ? [...prev.operating_states, value]
                        : prev.operating_states.filter(s => s !== value)
                }));
            }
        } else {
            setForm(prev => ({ ...prev, [name]: value }));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        console.log('📤 Form Data:', form);
        
        const submitData = {
            company_name: form.company_name,
            mc_number: form.mc_number,
            dot_number: form.dot_number || null,
            contact_person: form.contact_person,
            phone: form.phone,
            email: form.email,
            address: form.address || null,
            city: form.city,
            state: form.state,
            zip: form.zip || null,
            country: form.country || 'USA',
            trailer_types: form.trailer_types,
            insurance_expiry: form.insurance_expiry || null,
            operating_states: form.operating_states || [],
            current_location: form.current_location || null,
            current_route: form.current_route || null,
            available_capacity: parseInt(form.available_capacity) || 0,
            rating: parseFloat(form.rating) || 0,
            status: form.status || 'active',
            internal_notes: form.internal_notes || null,
        };
        
        console.log('📤 Submit Data:', submitData);
        
        setSubmitting(true);
        setErrors({});

        router.post('/dispatch/carriers', submitData, {
            onSuccess: () => {
                console.log('✅ Carrier created successfully!');
                setSubmitting(false);
                onSuccess();
                onClose();
            },
            onError: (errors) => {
                console.log('❌ Validation Errors:', errors);
                setSubmitting(false);
                setErrors(errors);
                
                // ✅ Show error in alert for debugging
                if (typeof errors === 'object') {
                    const errorMessages = Object.values(errors).flat().join('\n');
                    alert('Errors:\n' + errorMessages);
                }
            },
        });
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/50" onClick={onClose} />
            
            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-3xl rounded-2xl bg-card shadow-xl">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                            <Truck className="h-5 w-5 text-[#00AEEF]" />
                            Add New Carrier
                        </h2>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-1.5 hover:bg-muted transition-colors"
                        >
                            <X className="h-5 w-5 text-muted-foreground" />
                        </button>
                    </div>

                    {/* ✅ Display Errors */}
                    {Object.keys(errors).length > 0 && (
                        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm font-medium text-red-700">Please fix the following errors:</p>
                            <ul className="mt-1 text-xs text-red-600 list-disc list-inside">
                                {Object.entries(errors).map(([key, value]) => (
                                    <li key={key}>{key}: {value}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Company Name */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Company Name <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="company_name"
                                        value={form.company_name}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.company_name ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="e.g. Fast Freight Inc."
                                        required
                                    />
                                </div>
                                {errors.company_name && <p className="mt-1 text-xs text-red-500">{errors.company_name}</p>}
                            </div>

                            {/* MC Number */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    MC Number <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="mc_number"
                                        value={form.mc_number}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.mc_number ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="MC-123456"
                                        required
                                    />
                                </div>
                                {errors.mc_number && <p className="mt-1 text-xs text-red-500">{errors.mc_number}</p>}
                            </div>

                            {/* DOT Number */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    DOT Number
                                </label>
                                <div className="relative">
                                    <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="dot_number"
                                        value={form.dot_number}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="DOT-789012"
                                    />
                                </div>
                            </div>

                            {/* Contact Person */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Contact Person <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="contact_person"
                                        value={form.contact_person}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.contact_person ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                {errors.contact_person && <p className="mt-1 text-xs text-red-500">{errors.contact_person}</p>}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Phone <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.phone ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="(555) 123-4567"
                                        required
                                    />
                                </div>
                                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Email <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.email ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="info@fastfreight.com"
                                        required
                                    />
                                </div>
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Address
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="123 Main St"
                                    />
                                </div>
                            </div>

                            {/* City */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    City <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Map className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.city ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40`}
                                        placeholder="Los Angeles"
                                        required
                                    />
                                </div>
                                {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city}</p>}
                            </div>

                            {/* State */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    State <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <select
                                        name="state"
                                        value={form.state || ''}
                                        onChange={handleChange}
                                        className={`w-full rounded-lg border ${errors.state ? 'border-red-500' : 'border-border'} bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 appearance-none`}
                                        required
                                    >
                                        <option value="">Select State...</option>
                                        {availableStates.map(state => (
                                            <option key={state} value={state}>
                                                {state} - {US_STATES_FULL[state] || state}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.state && <p className="mt-1 text-xs text-red-500">{errors.state}</p>}
                            </div>

                            {/* Zip */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Zip Code
                                </label>
                                <input
                                    type="text"
                                    name="zip"
                                    value={form.zip}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="90001"
                                />
                            </div>

                            {/* Country */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={form.country}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="USA"
                                />
                            </div>

                            {/* Trailer Types */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-2">
                                    Trailer Types <span className="text-red-500">*</span>
                                </label>
                                <div className="flex flex-wrap gap-3">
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
                                                    checked={form.trailer_types.includes(type)}
                                                    onChange={handleChange}
                                                    className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF]"
                                                />
                                                <span>{labels[type] || type.replace('_', ' ').toUpperCase()}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.trailer_types && <p className="mt-1 text-xs text-red-500">{errors.trailer_types}</p>}
                            </div>

                            {/* Operating States */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-2">
                                    Operating States
                                    <span className="text-xs text-muted-foreground ml-2">
                                        ({availableStates.length} states available)
                                    </span>
                                </label>
                                
                                {/* Search input for states */}
                                <div className="relative mb-2">
                                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Search states..."
                                        value={operatingStateSearch}
                                        onChange={(e) => setOperatingStateSearch(e.target.value)}
                                        className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    />
                                </div>
                                
                                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 border border-border rounded-lg bg-background">
                                    {availableStates
                                        .filter(state => state.toLowerCase().includes(operatingStateSearch.toLowerCase()))
                                        .map(state => (
                                            <label 
                                                key={state} 
                                                className="flex items-center gap-1 text-xs cursor-pointer hover:bg-muted/50 px-1.5 py-0.5 rounded transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    name="operating_states"
                                                    value={state}
                                                    checked={form.operating_states.includes(state)}
                                                    onChange={handleChange}
                                                    className="rounded border-border text-[#00AEEF] focus:ring-[#00AEEF] h-3.5 w-3.5"
                                                />
                                                <span>
                                                    {state} - {US_STATES_FULL[state] || state}
                                                </span>
                                            </label>
                                        ))}
                                    {availableStates.filter(state => state.toLowerCase().includes(operatingStateSearch.toLowerCase())).length === 0 && (
                                        <p className="text-xs text-muted-foreground w-full text-center py-2">No states found</p>
                                    )}
                                </div>
                                
                                <div className="flex justify-between mt-1">
                                    <p className="text-xs text-muted-foreground">Select states where carrier operates</p>
                                    <p className="text-xs text-muted-foreground">
                                        Selected: <span className="font-medium text-[#00AEEF]">{form.operating_states.length}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Insurance Expiry */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Insurance Expiry
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="date"
                                        name="insurance_expiry"
                                        value={form.insurance_expiry}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    />
                                </div>
                            </div>

                            {/* Available Capacity */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Available Capacity
                                </label>
                                <input
                                    type="number"
                                    name="available_capacity"
                                    value={form.available_capacity}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="0"
                                    min="0"
                                />
                            </div>

                            {/* Rating */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Rating (0-5)
                                </label>
                                <input
                                    type="number"
                                    name="rating"
                                    value={form.rating}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    placeholder="0"
                                    min="0"
                                    max="5"
                                    step="0.1"
                                />
                            </div>

                            {/* Current Location */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Current Location
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="current_location"
                                        value={form.current_location}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="e.g. Chicago, IL"
                                    />
                                </div>
                            </div>

                            {/* Current Route */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Current Route
                                </label>
                                <div className="relative">
                                    <Truck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        name="current_route"
                                        value={form.current_route}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="e.g. I-95 North"
                                    />
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Status
                                </label>
                                <div className="relative">
                                    <CheckCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 appearance-none"
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </div>
                            </div>

                            {/* Internal Notes */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Internal Notes
                                </label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <textarea
                                        name="internal_notes"
                                        value={form.internal_notes}
                                        onChange={handleChange}
                                        rows={3}
                                        className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-none"
                                        placeholder="Any additional notes..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex justify-end gap-3 border-t border-border pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="px-4 py-2 rounded-lg bg-[#00AEEF] text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4" />
                                        Add Carrier
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function CarrierManagement({ carriers, filters, totalCount, states, trailerTypes, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [stateFilter, setStateFilter] = useState(filters.state ?? '');
    const [trailerFilter, setTrailerFilter] = useState(filters.trailer_type ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const availableStates = states && states.length > 0 ? states : US_STATES;

    const applyFilter = (params: object) => {
        router.get('/dispatch/carriers', {
            search,
            per_page: perPage,
            status: statusFilter,
            state: stateFilter,
            trailer_type: trailerFilter,
            ...params
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Are you sure you want to delete carrier "${name}"?`)) {
            router.delete(`/dispatch/carriers/${id}`);
        }
    };

    return (
        <>
            <Head title="Carrier Management" />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Dispatcher / <span className="font-medium text-foreground">Carrier Management</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Users className="h-6 w-6 text-[#00AEEF]" />
                            Carrier Management
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all transport carriers and their availability
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> Add Carrier
                    </button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect 
                        label="Status" 
                        options={statuses} 
                        value={statusFilter} 
                        onChange={(v) => {
                            setStatusFilter(v); 
                            applyFilter({ status: v, page: 1 }); 
                        }}
                    />
                    <FilterSelect 
                        label="State" 
                        options={availableStates} 
                        value={stateFilter} 
                        onChange={(v) => {
                            setStateFilter(v); 
                            applyFilter({ state: v, page: 1 }); 
                        }}
                    />
                    <FilterSelect 
                        label="Trailer Type" 
                        options={trailerTypes.map(t => t.replace('_', ' ').toUpperCase())} 
                        value={trailerFilter} 
                        onChange={(v) => {
                            setTrailerFilter(v); 
                            applyFilter({ trailer_type: v, page: 1 }); 
                        }}
                        placeholder="All Types"
                    />
                    <button
                        onClick={() => {
                            setStatusFilter('');
                            setStateFilter('');
                            setTrailerFilter('');
                            setSearch('');
                            applyFilter({ status: '', state: '', trailer_type: '', search: '', page: 1 });
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <p className="text-xs text-muted-foreground">Total Carriers</p>
                        <p className="text-lg font-bold">{totalCount}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <p className="text-xs text-muted-foreground">Active</p>
                        <p className="text-lg font-bold text-green-600">
                            {carriers.data.filter(c => c.status === 'active').length}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <p className="text-xs text-muted-foreground">Available</p>
                        <p className="text-lg font-bold text-blue-600">
                            {carriers.data.filter(c => c.available_capacity > 0).length}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <p className="text-xs text-muted-foreground">Suspended</p>
                        <p className="text-lg font-bold text-red-600">
                            {carriers.data.filter(c => c.status === 'suspended').length}
                        </p>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select
                                value={perPage}
                                onChange={e => {
                                    const v = Number(e.target.value); 
                                    setPerPage(v); 
                                    applyFilter({ per_page: v, page: 1 }); 
                                }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search carriers..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52"
                                />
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
                                                <button
                                                    onClick={() => setIsModalOpen(true)}
                                                    className="text-[#00AEEF] hover:underline"
                                                >
                                                    Add your first carrier
                                                </button>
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
                                                        href={`/dispatch/carriers/${carrier.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <Link
                                                        href={`/dispatch/carriers/${carrier.id}/edit`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(carrier.id, carrier.company_name)}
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
                            Showing <span className="font-medium text-foreground">{carriers.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{carriers.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{carriers.total}</span> entries
                            {totalCount > carriers.total && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: carriers.current_page === 1 },
                                { icon: ChevronLeft, page: carriers.current_page - 1, disabled: carriers.current_page === 1 },
                                { icon: ChevronRight, page: carriers.current_page + 1, disabled: carriers.current_page === carriers.last_page },
                                { icon: ChevronsRight, page: carriers.last_page, disabled: carriers.current_page === carriers.last_page },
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

                {/* Add Carrier Modal */}
                <AddCarrierModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        router.reload({ only: ['carriers', 'totalCount'] });
                    }}
                    states={availableStates}
                    trailerTypes={trailerTypes}
                />
            </div>
        </>
    );
}