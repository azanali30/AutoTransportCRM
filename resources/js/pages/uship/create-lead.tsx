import { Head, useForm, Link } from '@inertiajs/react';
import { ChevronLeft, Save, X, Ship, User, MapPin, Building2, Car, UserCircle, Phone, Mail, Calendar, DollarSign, Image } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { VehicleFieldsFactory } from '@/components/uship/VehicleFieldsFactory';
import type { VehicleCategory, UshipLeadFormData } from '@/types/uship';

type Props = {
    salesAgents: { id: number; name: string; email: string }[];
};

// Extended form data type
interface FormData extends UshipLeadFormData {
    images: string[];
}

const categoryOptions = [
    { value: 'cars', label: 'Cars' },
    { value: 'motorcycle', label: 'Motorcycle' },
    { value: 'boat', label: 'Boat' },
    { value: 'rv', label: 'RV' },
];

const statusOptions = [
    { value: 'New', label: 'New' },
    { value: 'Assigned', label: 'Assigned' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Cancelled', label: 'Cancelled' },
];

// Section Card Component
function SectionCard({ title, children, icon: Icon }: { title: string; children: React.ReactNode; icon?: any }) {
    return (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="border-b border-border px-5 py-3.5 bg-muted/20 flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4 text-[#00AEEF]" />}
                <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            </div>
            <div className="px-5 py-4">
                {children}
            </div>
        </div>
    );
}

export default function CreateUshipLead({ salesAgents }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm<FormData>({
        assigned_by: '',
        sales_agent_id: '',
        status: 'New',
        uship_listing_id: '',
        pickup_city: '',
        pickup_state: '',
        delivery_city: '',
        delivery_state: '',
        pickup_from: '',
        pickup_to: '',
        lowest_offer: '',
        service_type: 'Open',
        dealership_name: '',
        dealership_address: '',
        dealership_phone: '',
        category: 'cars',
        year: '',
        make: '',
        model: '',
        vin: '',
        stock: '',
        vehicle_runs: false,
        modified: false,
        sidecar: false,
        trike: false,
        on_trailer: false,
        length: '',
        width: '',
        height: '',
        ground_clearance: '',
        wheel_base: '',
        curb_weight: '',
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        notes: '',
        images: [],
    });

    const [category, setCategory] = useState<VehicleCategory>('cars');

    // Log data changes for debugging
    useEffect(() => {
        console.log('Form Data:', data);
    }, [data]);

    const handleChange = (field: string, value: any) => {
        console.log(`Changing ${field} to:`, value);
        setData(field as keyof FormData, value);
    };

    const handleCategoryChange = (value: string) => {
        const newCategory = value as VehicleCategory;
        setCategory(newCategory);
        setData('category', newCategory);
        
        // Reset category-specific fields
        const resetData = {
            ...data,
            category: newCategory,
            vehicle_runs: false,
            modified: false,
            sidecar: false,
            trike: false,
            on_trailer: false,
            length: '',
            width: '',
            height: '',
            ground_clearance: '',
            wheel_base: '',
            curb_weight: '',
        };
        setData(resetData);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Submitting form with data:', data);
        
        post('/uship/leads', {
            onSuccess: () => {
                console.log('Lead created successfully!');
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
            },
        });
    };

    // Helper function to get error for a field
    const getError = (field: string): string | undefined => {
        return errors[field as keyof FormData];
    };

    return (
        <>
            <Head title="New UShip Lead" />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / UShip / <span className="font-medium text-foreground">New Lead</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Create New Lead</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Add a new UShip lead to the system
                        </p>
                    </div>
                    <Link
                        href="/uship/leads"
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <X className="h-4 w-4" /> Cancel
                    </Link>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Column */}
                        <div className="space-y-6">
                            {/* Customer Information */}
                            <SectionCard title="Customer Information" icon={User}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Full Name <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <input
                                                    type="text"
                                                    value={data.customer_name}
                                                    onChange={(e) => handleChange('customer_name', e.target.value)}
                                                    className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                    placeholder="Enter customer name"
                                                    required
                                                />
                                            </div>
                                            {getError('customer_name') && <p className="text-xs text-red-500">{getError('customer_name')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Phone <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <input
                                                    type="tel"
                                                    value={data.customer_phone}
                                                    onChange={(e) => handleChange('customer_phone', e.target.value)}
                                                    className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                    placeholder="+1 (555) 000-0000"
                                                    required
                                                />
                                            </div>
                                            {getError('customer_phone') && <p className="text-xs text-red-500">{getError('customer_phone')}</p>}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-foreground">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <input
                                                type="email"
                                                value={data.customer_email}
                                                onChange={(e) => handleChange('customer_email', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="customer@example.com"
                                            />
                                        </div>
                                        {getError('customer_email') && <p className="text-xs text-red-500">{getError('customer_email')}</p>}
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Pickup & Delivery */}
                            <SectionCard title="Pickup & Delivery" icon={MapPin}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Pickup City <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.pickup_city}
                                                onChange={(e) => handleChange('pickup_city', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="Los Angeles"
                                                required
                                            />
                                            {getError('pickup_city') && <p className="text-xs text-red-500">{getError('pickup_city')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Pickup State <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.pickup_state}
                                                onChange={(e) => handleChange('pickup_state', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="CA"
                                                required
                                            />
                                            {getError('pickup_state') && <p className="text-xs text-red-500">{getError('pickup_state')}</p>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Delivery City <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.delivery_city}
                                                onChange={(e) => handleChange('delivery_city', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="New York"
                                                required
                                            />
                                            {getError('delivery_city') && <p className="text-xs text-red-500">{getError('delivery_city')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Delivery State <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.delivery_state}
                                                onChange={(e) => handleChange('delivery_state', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="NY"
                                                required
                                            />
                                            {getError('delivery_state') && <p className="text-xs text-red-500">{getError('delivery_state')}</p>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Available From
                                            </label>
                                            <div className="relative">
                                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <input
                                                    type="date"
                                                    value={data.pickup_from}
                                                    onChange={(e) => handleChange('pickup_from', e.target.value)}
                                                    className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                />
                                            </div>
                                            {getError('pickup_from') && <p className="text-xs text-red-500">{getError('pickup_from')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Available To
                                            </label>
                                            <div className="relative">
                                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <input
                                                    type="date"
                                                    value={data.pickup_to}
                                                    onChange={(e) => handleChange('pickup_to', e.target.value)}
                                                    className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                />
                                            </div>
                                            {getError('pickup_to') && <p className="text-xs text-red-500">{getError('pickup_to')}</p>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Lowest Offer
                                            </label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <input
                                                    type="number"
                                                    value={data.lowest_offer}
                                                    onChange={(e) => handleChange('lowest_offer', e.target.value)}
                                                    className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                    placeholder="0.00"
                                                    step="0.01"
                                                />
                                            </div>
                                            {getError('lowest_offer') && <p className="text-xs text-red-500">{getError('lowest_offer')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Service Type
                                            </label>
                                            <select
                                                value={data.service_type}
                                                onChange={(e) => handleChange('service_type', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                <option value="Open">Open</option>
                                                <option value="Enclosed">Enclosed</option>
                                                <option value="Tow Away">Tow Away</option>
                                            </select>
                                            {getError('service_type') && <p className="text-xs text-red-500">{getError('service_type')}</p>}
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            {/* Vehicle Information */}
                            <SectionCard title="Vehicle Information" icon={Car}>
                                <div className="space-y-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-foreground">
                                            Vehicle Category
                                        </label>
                                        <select
                                            value={category}
                                            onChange={(e) => handleCategoryChange(e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        >
                                            {categoryOptions.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="pt-2 border-t border-border">
                                        <VehicleFieldsFactory
                                            category={category}
                                            data={data}
                                            onChange={handleChange}
                                            errors={errors}
                                        />
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Dealer Information */}
                            <SectionCard title="Dealer Information" icon={Building2}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Dealer Name
                                            </label>
                                            <input
                                                type="text"
                                                value={data.dealership_name}
                                                onChange={(e) => handleChange('dealership_name', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="Dealership name"
                                            />
                                            {getError('dealership_name') && <p className="text-xs text-red-500">{getError('dealership_name')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Dealer Phone
                                            </label>
                                            <input
                                                type="tel"
                                                value={data.dealership_phone}
                                                onChange={(e) => handleChange('dealership_phone', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                                placeholder="+1 (555) 000-0000"
                                            />
                                            {getError('dealership_phone') && <p className="text-xs text-red-500">{getError('dealership_phone')}</p>}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-foreground">
                                            Dealer Address
                                        </label>
                                        <input
                                            type="text"
                                            value={data.dealership_address}
                                            onChange={(e) => handleChange('dealership_address', e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            placeholder="123 Main St, City, State"
                                        />
                                        {getError('dealership_address') && <p className="text-xs text-red-500">{getError('dealership_address')}</p>}
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Images Upload */}
                            <SectionCard title="Vehicle Images" icon={Image}>
                                <ImageUpload
                                    value={data.images}
                                    onChange={(images) => handleChange('images', images)}
                                    maxFiles={5}
                                    maxSize={5}
                                    error={getError('images')}
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                    Upload up to 5 images of the vehicle. Supported formats: JPG, PNG, WebP
                                </p>
                            </SectionCard>

                            {/* Assignment */}
                            <SectionCard title="Assignment & Notes" icon={UserCircle}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Assign to
                                            </label>
                                            <select
                                                value={data.sales_agent_id}
                                                onChange={(e) => handleChange('sales_agent_id', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                <option value="">Select Agent</option>
                                                {salesAgents.map(a => (
                                                    <option key={a.id} value={String(a.id)}>
                                                        {a.name} ({a.email})
                                                    </option>
                                                ))}
                                            </select>
                                            {getError('sales_agent_id') && <p className="text-xs text-red-500">{getError('sales_agent_id')}</p>}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-foreground">
                                                Status
                                            </label>
                                            <select
                                                value={data.status}
                                                onChange={(e) => handleChange('status', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                {statusOptions.map(opt => (
                                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                ))}
                                            </select>
                                            {getError('status') && <p className="text-xs text-red-500">{getError('status')}</p>}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-foreground">
                                            UShip Listing ID
                                        </label>
                                        <input
                                            type="text"
                                            value={data.uship_listing_id}
                                            onChange={(e) => handleChange('uship_listing_id', e.target.value)}
                                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            placeholder="USHIP-2024-001"
                                        />
                                        {getError('uship_listing_id') && <p className="text-xs text-red-500">{getError('uship_listing_id')}</p>}
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-foreground">
                                            Notes
                                        </label>
                                        <textarea
                                            value={data.notes}
                                            onChange={(e) => handleChange('notes', e.target.value)}
                                            rows={3}
                                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-none"
                                            placeholder="Add any additional notes..."
                                        />
                                        {getError('notes') && <p className="text-xs text-red-500">{getError('notes')}</p>}
                                    </div>
                                </div>
                            </SectionCard>
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href="/uship/leads"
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
                            {processing ? 'Creating...' : 'Create Lead'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}