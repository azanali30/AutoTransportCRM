// resources/js/Pages/sales/orders/edit.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    X,
    User,
    Phone,
    Mail,
    MapPin,
    Truck,
    DollarSign,
    FileText,
    AlertCircle,
    Building,
    Hash,
    Calendar,
    CreditCard,
    Users,
    TrendingUp,
    TrendingDown,
    Calculator,
    CheckCircle,
    Ship,
    Phone as PhoneIcon,
    Gavel,
    Lock,
    Plus,
    Trash2,
    Car,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type BookingAddress = {
    id: number;
    type: 'pickup' | 'delivery';
    contact_name: string;
    email: string | null;
    phone_primary: string;
    phone_secondary: string | null;
    zip_code: string;
    state: string;
    city: string;
    location: string;
    address: string;
    additional_info: string | null;
    scheduled_at: string | null;
};

type BookingVehicle = {
    id: number;
    brand: string;
    model: string;
    make_year: string;
    vin: string | null;
    license_number: string | null;
    color: string | null;
    brakes: string | null;
    running_condition: string | null;
    rails: string | null;
    powered_by: string | null;
    additional_info: string | null;
};

type Booking = {
    id: number;
    reference: string;
    customer_id: number | null;
    booked_by: number | null;
    approved_by: number | null;
    payment_mode: string | null;
    truck_type: string | null;
    sales_amount: number | string;
    dispatcher_amount: number | string;
    driver_amount: number | string;
    request_status: string | null;
    deal_status: string | null;
    is_auction: boolean;
    notes: string | null;
    driver_id: number | null;
    carrier_id: number | null;
    dispatch_status: string | null;
    dispatch_date: string | null;
    estimated_pickup: string | null;
    estimated_delivery: string | null;
    carrier_rate: number | string | null;
    broker_fee: number | string | null;
    dispatcher_notes: string | null;
    dispatched_by: number | null;
    order_source: string | null;
    created_at: string;
    updated_at: string;
    carrier_name?: string | null;
    customer?: { id: number; name: string; phone: string; email: string } | null;
    carrier?: { id: number; company_name: string; phone: string; email?: string } | null;
    pickup_address?: BookingAddress | null;
    delivery_address?: BookingAddress | null;
    vehicles?: BookingVehicle[] | null;
    auction_details?: {
        auction_name: string | null;
        buyer_name: string | null;
        buyer_number: string | null;
        stock_number: string | null;
        gate_pass_number: string | null;
        gate_pin: string | null;
        pickup_slip_number: string | null;
        additional_info: string | null;
    } | null;
};

type Props = {
    booking: Booking;
    customers: { id: number; name: string; phone: string; email: string }[];
    auth?: { user?: { id: number; name: string; email: string; role?: string; is_admin?: boolean } };
};

function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <label className="block text-xs font-medium text-muted-foreground mb-1">
            {children}
            {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

function Input({ className = '', error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    return (
        <div>
            <input
                {...props}
                value={props.value ?? ''}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-border'} bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
    );
}

function Select({ children, className = '', error, disabled = false, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string; disabled?: boolean }) {
    return (
        <div>
            <select
                {...props}
                value={props.value ?? ''}
                disabled={disabled}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-border'} bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            >
                {children}
            </select>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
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
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-border'} bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-y disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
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
        <div className={`rounded-2xl border border-border bg-card shadow-sm overflow-hidden transition-all hover:shadow-md ${className}`}>
            <div className="border-b border-border bg-muted/30 px-6 py-4">
                <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        {Icon && <Icon className="h-4 w-4 text-[#00AEEF]" />}
                        {title}
                    </h2>
                    {badge !== undefined && (
                        <span className="rounded-full bg-[#00AEEF]/10 px-2.5 py-0.5 text-xs font-semibold text-[#00AEEF]">
                            {badge}
                        </span>
                    )}
                </div>
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    );
}

function VehicleBlock({
    index, total, vehicle, onChange, onRemove, errors = {}
}: {
    index: number;
    total: number;
    vehicle: any;
    onChange: (v: any) => void;
    onRemove: () => void;
    errors?: Record<string, string>;
}) {
    const set = (key: string, val: string) => onChange({ ...vehicle, [key]: val });
    const years = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

    return (
        <div className="group rounded-xl border border-border bg-muted/20 p-5 transition-all hover:border-[#00AEEF]/30">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                        <Car className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">
                            Vehicle #{index + 1}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {vehicle.brand || 'New Vehicle'} {vehicle.model}
                        </p>
                    </div>
                </div>
                {total > 1 && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-red-500 transition-colors hover:bg-red-500/20"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <div className="md:col-span-1">
                    <FormLabel required>Brand</FormLabel>
                    <Input 
                        value={vehicle.brand ?? ''} 
                        onChange={e => set('brand', e.target.value)} 
                        placeholder="e.g. Ford"
                        error={errors[`vehicles.${index}.brand`]}
                    />
                </div>
                <div className="md:col-span-1">
                    <FormLabel required>Model</FormLabel>
                    <Input 
                        value={vehicle.model ?? ''} 
                        onChange={e => set('model', e.target.value)} 
                        placeholder="e.g. F-150"
                        error={errors[`vehicles.${index}.model`]}
                    />
                </div>
                <div className="md:col-span-1">
                    <FormLabel required>Year</FormLabel>
                    <Select 
                        value={vehicle.make_year ?? ''} 
                        onChange={e => set('make_year', e.target.value)}
                        error={errors[`vehicles.${index}.make_year`]}
                    >
                        <option value="">Select Year</option>
                        {years.map(y => <option key={y}>{y}</option>)}
                    </Select>
                </div>
                <div className="md:col-span-1">
                    <FormLabel required>VIN</FormLabel>
                    <Input 
                        value={vehicle.vin ?? ''} 
                        onChange={e => set('vin', e.target.value)} 
                        placeholder="17-char VIN"
                        error={errors[`vehicles.${index}.vin`]}
                    />
                </div>
                <div className="md:col-span-1">
                    <FormLabel>License</FormLabel>
                    <Input 
                        value={vehicle.license_number ?? ''} 
                        onChange={e => set('license_number', e.target.value)} 
                        placeholder="License plate"
                    />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                    <FormLabel>Color</FormLabel>
                    <Input value={vehicle.color ?? ''} onChange={e => set('color', e.target.value)} placeholder="e.g. White" />
                </div>
                <div>
                    <FormLabel required>Brakes</FormLabel>
                    <Select 
                        value={vehicle.brakes ?? ''} 
                        onChange={e => set('brakes', e.target.value)}
                        error={errors[`vehicles.${index}.brakes`]}
                    >
                        <option value="">Select</option>
                        <option>Working</option>
                        <option>Not Working</option>
                    </Select>
                </div>
                <div>
                    <FormLabel required>Condition</FormLabel>
                    <Select 
                        value={vehicle.running_condition ?? ''} 
                        onChange={e => set('running_condition', e.target.value)}
                        error={errors[`vehicles.${index}.running_condition`]}
                    >
                        <option value="">Select</option>
                        <option>Runs & Drives</option>
                        <option>Runs Only</option>
                        <option>Inoperable</option>
                    </Select>
                </div>
                <div>
                    <FormLabel required>Rolls</FormLabel>
                    <Select 
                        value={vehicle.rolls ?? ''} 
                        onChange={e => set('rolls', e.target.value)}
                        error={errors[`vehicles.${index}.rolls`]}
                    >
                        <option value="">Select</option>
                        <option>Yes</option>
                        <option>No</option>
                    </Select>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                    <FormLabel required>Powered By</FormLabel>
                    <Select 
                        value={vehicle.powered_by ?? ''} 
                        onChange={e => set('powered_by', e.target.value)}
                        error={errors[`vehicles.${index}.powered_by`]}
                    >
                        <option value="">Select</option>
                        <option>Gas</option>
                        <option>Diesel</option>
                        <option>Electric</option>
                        <option>Hybrid</option>
                    </Select>
                </div>
                <div>
                    <FormLabel>Additional Info</FormLabel>
                    <Input 
                        value={vehicle.additional_info ?? ''} 
                        onChange={e => set('additional_info', e.target.value)} 
                        placeholder="Extra details..."
                    />
                </div>
            </div>
        </div>
    );
}

function AddressBlock({ 
    type, 
    address, 
    onChange, 
    errors = {} 
}: { 
    type: 'pickup' | 'delivery';
    address: any;
    onChange: (addr: any) => void;
    errors?: Record<string, string>;
}) {
    const set = (key: string, val: string) => onChange({ ...address, [key]: val });
    const label = type === 'pickup' ? 'Pickup Location' : 'Delivery Location';
    const icon = type === 'pickup' ? MapPin : MapPin;
    const iconColor = type === 'pickup' ? 'text-green-500' : 'text-blue-500';

    return (
        <SectionCard title={label} icon={icon}>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <FormLabel required>Contact Name</FormLabel>
                    <Input 
                        name="contact_name"
                        value={address.contact_name ?? ''} 
                        onChange={e => set('contact_name', e.target.value)} 
                        placeholder="Full name"
                        error={errors[`${type}.contact_name`]}
                    />
                </div>
                <div>
                    <FormLabel>Email</FormLabel>
                    <Input 
                        name="email"
                        value={address.email ?? ''} 
                        onChange={e => set('email', e.target.value)} 
                        type="email"
                        placeholder="email@example.com"
                    />
                </div>
                <div>
                    <FormLabel required>Phone Primary</FormLabel>
                    <Input 
                        name="phone_primary"
                        value={address.phone_primary ?? ''} 
                        onChange={e => set('phone_primary', e.target.value)} 
                        placeholder="(555) 123-4567"
                        error={errors[`${type}.phone_primary`]}
                    />
                </div>
                <div>
                    <FormLabel>Phone Secondary</FormLabel>
                    <Input 
                        name="phone_secondary"
                        value={address.phone_secondary ?? ''} 
                        onChange={e => set('phone_secondary', e.target.value)} 
                        placeholder="(555) 987-6543"
                    />
                </div>
                <div className="col-span-2">
                    <FormLabel>Address</FormLabel>
                    <Input 
                        name="address"
                        value={address.address ?? ''} 
                        onChange={e => set('address', e.target.value)} 
                        placeholder="Street address"
                    />
                </div>
                <div>
                    <FormLabel>City</FormLabel>
                    <Input 
                        name="city"
                        value={address.city ?? ''} 
                        onChange={e => set('city', e.target.value)} 
                        placeholder="City"
                    />
                </div>
                <div>
                    <FormLabel>State</FormLabel>
                    <Input 
                        name="state"
                        value={address.state ?? ''} 
                        onChange={e => set('state', e.target.value)} 
                        placeholder="State"
                    />
                </div>
                <div>
                    <FormLabel>Zip Code</FormLabel>
                    <Input 
                        name="zip_code"
                        value={address.zip_code ?? ''} 
                        onChange={e => set('zip_code', e.target.value)} 
                        placeholder="12345"
                    />
                </div>
                <div>
                    <FormLabel>Location</FormLabel>
                    <Input 
                        name="location"
                        value={address.location ?? ''} 
                        onChange={e => set('location', e.target.value)} 
                        placeholder="e.g. Warehouse, Office"
                    />
                </div>
                <div>
                    <FormLabel>Scheduled Date</FormLabel>
                    <Input 
                        name="scheduled_at"
                        value={address.scheduled_at ?? ''} 
                        onChange={e => set('scheduled_at', e.target.value)} 
                        type="datetime-local"
                    />
                </div>
            </div>
        </SectionCard>
    );
}

const formatAmount = (amount: any): string => {
    const num = Number(amount);
    return isNaN(num) ? '0.00' : num.toFixed(2);
};

const defaultVehicle: any = {
    id: 0,
    brand: '',
    model: '',
    make_year: '',
    vin: '',
    license_number: '',
    color: '',
    brakes: '',
    running_condition: '',
    rolls: '',
    powered_by: '',
    additional_info: '',
};

export default function SalesEditBooking({ booking, customers, auth }: Props) {
    const isAdmin = auth?.user?.role === 'admin' || auth?.user?.is_admin === true;
    const isDispatcher = auth?.user?.role === 'dispatcher';
    const canChangeStatus = isAdmin || isDispatcher;

    const initialVehicles = Array.isArray(booking.vehicles) && booking.vehicles.length > 0
        ? booking.vehicles
        : [{ ...defaultVehicle }];

    const [form, setForm] = useState({
        customer_id: booking.customer_id || '',
        payment_mode: booking.payment_mode || '',
        truck_type: booking.truck_type || '',
        sales_amount: booking.sales_amount || '',
        dispatcher_amount: booking.dispatcher_amount || '',
        driver_amount: booking.driver_amount || '',
        request_status: booking.request_status || 'Pending',
        deal_status: booking.deal_status || 'Open',
        is_auction: booking.is_auction || false,
        order_source: booking.order_source || '',
        notes: booking.notes || '',
        vehicles: initialVehicles,
        pickup: {
            contact_name: booking.pickup_address?.contact_name || '',
            email: booking.pickup_address?.email || '',
            phone_primary: booking.pickup_address?.phone_primary || '',
            phone_secondary: booking.pickup_address?.phone_secondary || '',
            zip_code: booking.pickup_address?.zip_code || '',
            state: booking.pickup_address?.state || '',
            city: booking.pickup_address?.city || '',
            location: booking.pickup_address?.location || '',
            address: booking.pickup_address?.address || '',
            scheduled_at: booking.pickup_address?.scheduled_at || '',
        },
        delivery: {
            contact_name: booking.delivery_address?.contact_name || '',
            email: booking.delivery_address?.email || '',
            phone_primary: booking.delivery_address?.phone_primary || '',
            phone_secondary: booking.delivery_address?.phone_secondary || '',
            zip_code: booking.delivery_address?.zip_code || '',
            state: booking.delivery_address?.state || '',
            city: booking.delivery_address?.city || '',
            location: booking.delivery_address?.location || '',
            address: booking.delivery_address?.address || '',
            scheduled_at: booking.delivery_address?.scheduled_at || '',
        },
        auction: {
            auction_name: booking.auction_details?.auction_name || '',
            buyer_name: booking.auction_details?.buyer_name || '',
            buyer_number: booking.auction_details?.buyer_number || '',
            stock_number: booking.auction_details?.stock_number || '',
            gate_pass_number: booking.auction_details?.gate_pass_number || '',
            gate_pin: booking.auction_details?.gate_pin || '',
            pickup_slip_number: booking.auction_details?.pickup_slip_number || '',
            additional_info: booking.auction_details?.additional_info || '',
        },
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [previousStatus, setPreviousStatus] = useState(booking.request_status);

    const salesAmount = Number(form.sales_amount) || 0;
    const driverAmount = Number(form.driver_amount) || 0;
    const dispatcherAmount = salesAmount - driverAmount;

    useEffect(() => {
        const calculatedDispatcher = salesAmount - driverAmount;
        setForm(prev => ({
            ...prev,
            dispatcher_amount: calculatedDispatcher >= 0 ? String(calculatedDispatcher) : '0',
        }));
    }, [form.sales_amount, form.driver_amount]);

    useEffect(() => {
        if (form.request_status === 'Approved' && previousStatus !== 'Approved') {
            if (auth?.user?.id) {
                setForm(prev => ({
                    ...prev,
                    approved_by: auth.user.id,
                }));
            }
        }
        setPreviousStatus(form.request_status);
    }, [form.request_status]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setForm(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent as keyof typeof prev],
                    [child]: type === 'checkbox' ? checked : value,
                }
            }));
        } else {
            setForm(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked : value,
            }));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleVehicleChange = (index: number, field: string, value: any) => {
        const updatedVehicles = [...(form.vehicles || [])];
        updatedVehicles[index] = { ...updatedVehicles[index], [field]: value };
        setForm(prev => ({ ...prev, vehicles: updatedVehicles }));
    };

    const addVehicle = () => {
        setForm(prev => ({
            ...prev,
            vehicles: [...(prev.vehicles || []), { ...defaultVehicle }]
        }));
    };

    const removeVehicle = (index: number) => {
        if ((form.vehicles || []).length > 1) {
            const updatedVehicles = [...(form.vehicles || [])];
            updatedVehicles.splice(index, 1);
            setForm(prev => ({ ...prev, vehicles: updatedVehicles }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const submitData = {
            ...form,
            dispatcher_amount: dispatcherAmount >= 0 ? dispatcherAmount : 0,
            approved_by: form.request_status === 'Approved' ? (auth?.user?.id || null) : null,
        };

        router.put(`/sales/orders/${booking.id}`, submitData, {
            onSuccess: () => {
                setSubmitting(false);
                router.visit(`/sales/orders/${booking.id}`);
            },
            onError: (errors) => {
                setSubmitting(false);
                setErrors(errors);
            },
        });
    };

    const statusOptions = [
        { value: 'Pending', label: 'Pending' },
        { value: 'Approved', label: 'Approved' },
        { value: 'Rejected', label: 'Rejected' },
        { value: 'Completed', label: 'Completed' },
        { value: 'Cancelled', label: 'Cancelled' },
    ];

    const dealStatusOptions = [
        { value: 'Open', label: 'Open' },
        { value: 'Won', label: 'Won' },
        { value: 'Lost', label: 'Lost' },
        { value: 'On Hold', label: 'On Hold' },
    ];

    const truckTypes = [
        'Flatbed',
        'Refrigerated',
        'Dry Van',
        'Step Deck',
        'Lowboy',
        'Hot Shot',
        'Box Truck',
        'Open Carrier',
        'Enclosed Carrier',
        'Other'
    ];

    const totalVehicles = form.vehicles?.length || 0;

    if (!booking) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#00AEEF] border-r-transparent"></div>
                    <p className="mt-4 text-muted-foreground">Loading booking...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head title={`Edit Booking #${booking.reference}`} />
            <div className="flex flex-col gap-5 p-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <Link
                                href={`/sales/orders/${booking.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <p className="text-xs text-muted-foreground mb-0.5">
                                    Home / Sales / <Link href="/sales/orders" className="hover:text-foreground">Orders</Link> / 
                                    <Link href={`/sales/orders/${booking.id}`} className="hover:text-foreground"> #{booking.reference}</Link> / 
                                    <span className="font-medium text-foreground"> Edit</span>
                                </p>
                                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Edit Booking #{booking.reference}
                                </h1>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Last updated: {new Date(booking.updated_at).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link
                            href={`/sales/orders/${booking.id}`}
                            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <X className="h-4 w-4" /> Cancel
                        </Link>
                        <button
                            type="submit"
                            form="edit-booking-form"
                            disabled={submitting}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${submitting ? 'animate-spin' : ''}`} />
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Vehicles</span>
                            <Car className="h-4 w-4 text-[#00AEEF]" />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-foreground">{totalVehicles}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</span>
                            <div className="flex items-center gap-1">
                                <span className={`inline-flex h-2 w-2 rounded-full ${
                                    form.request_status === 'Approved' ? 'bg-green-500' :
                                    form.request_status === 'Pending' ? 'bg-yellow-500' :
                                    form.request_status === 'Rejected' ? 'bg-red-500' : 'bg-blue-500'
                                }`} />
                            </div>
                        </div>
                        <p className="mt-2 text-lg font-semibold text-foreground">{form.request_status}</p>
                        <p className="text-xs text-muted-foreground">Deal: {form.deal_status}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Source</span>
                            <div className="flex items-center gap-1">
                                {form.order_source === 'uship' ? (
                                    <Ship className="h-4 w-4 text-[#00AEEF]" />
                                ) : form.order_source === 'cold_outreach' ? (
                                    <PhoneIcon className="h-4 w-4 text-orange-400" />
                                ) : (
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                )}
                            </div>
                        </div>
                        <p className="mt-2 text-lg font-semibold text-foreground">
                            {form.order_source === 'uship' ? 'UShip Lead' :
                             form.order_source === 'cold_outreach' ? 'Cold Outreach' : '—'}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payment</span>
                            <CreditCard className="h-4 w-4 text-purple-400" />
                        </div>
                        <p className="mt-2 text-lg font-semibold text-foreground">{form.payment_mode || '—'}</p>
                        <p className="text-xs text-muted-foreground">Truck: {form.truck_type || '—'}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Amount</span>
                            <DollarSign className="h-4 w-4 text-green-500" />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-green-500">
                            ${Number(form.sales_amount || 0).toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Errors */}
                {Object.keys(errors).length > 0 && (
                    <div className="rounded-xl border border-red-500 bg-red-50 dark:bg-red-950/20 p-4">
                        <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4" />
                            Please fix the following errors:
                        </h3>
                        <ul className="mt-2 list-disc pl-5 text-sm text-red-600 dark:text-red-300">
                            {Object.entries(errors).map(([key, value]) => (
                                <li key={key}>{value}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Form */}
                <form id="edit-booking-form" onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {/* Customer Information */}
                        <SectionCard title="Customer & Booking Details" icon={User}>
                            <div className="space-y-4">
                                <div>
                                    <FormLabel required>Customer</FormLabel>
                                    <Select 
                                        value={form.customer_id} 
                                        onChange={handleChange}
                                        name="customer_id"
                                        error={errors.customer_id}
                                    >
                                        <option value="">Select customer...</option>
                                        {customers?.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                                        ))}
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel required>Payment Mode</FormLabel>
                                    <Select 
                                        value={form.payment_mode} 
                                        onChange={handleChange}
                                        name="payment_mode"
                                        error={errors.payment_mode}
                                    >
                                        <option value="">Select payment mode...</option>
                                        <option value="Zelle">Zelle</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel required>Order Source</FormLabel>
                                    <Select 
                                        value={form.order_source} 
                                        onChange={handleChange}
                                        name="order_source"
                                        error={errors.order_source}
                                    >
                                        <option value="">Select source...</option>
                                        <option value="uship">🚢 UShip Lead</option>
                                        <option value="cold_outreach">📞 Cold Outreach</option>
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel required>Request Status</FormLabel>
                                    <Select 
                                        value={form.request_status} 
                                        onChange={handleChange}
                                        name="request_status"
                                        error={errors.request_status}
                                        disabled={!canChangeStatus}
                                    >
                                        {statusOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </Select>
                                    {!canChangeStatus && (
                                        <p className="mt-1 text-xs text-yellow-600 dark:text-yellow-500 flex items-center gap-1">
                                            <Lock className="h-3 w-3" />
                                            Only Admin or Dispatcher can change status
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <FormLabel required>Deal Status</FormLabel>
                                    <Select 
                                        value={form.deal_status} 
                                        onChange={handleChange}
                                        name="deal_status"
                                        error={errors.deal_status}
                                        disabled={!canChangeStatus}
                                    >
                                        {dealStatusOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </Select>
                                    {!canChangeStatus && (
                                        <p className="mt-1 text-xs text-yellow-600 dark:text-yellow-500 flex items-center gap-1">
                                            <Lock className="h-3 w-3" />
                                            Only Admin or Dispatcher can change deal status
                                        </p>
                                    )}
                                </div>
                            </div>
                        </SectionCard>

                        <SectionCard title="Vehicle & Pricing" icon={Truck}>
                            <div className="space-y-4">
                                <div>
                                    <FormLabel required>Truck Type</FormLabel>
                                    <Select 
                                        value={form.truck_type} 
                                        onChange={handleChange}
                                        name="truck_type"
                                        error={errors.truck_type}
                                    >
                                        <option value="">Select type...</option>
                                        {truckTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </Select>
                                </div>
                                <div>
                                    <FormLabel required>Sales Amount ($)</FormLabel>
                                    <Input 
                                        type="number"
                                        name="sales_amount"
                                        value={form.sales_amount} 
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        step="0.01"
                                        error={errors.sales_amount}
                                    />
                                </div>
                                <div className="flex items-center gap-3 py-2">
                                    <input
                                        type="checkbox"
                                        id="is_auction"
                                        name="is_auction"
                                        checked={form.is_auction}
                                        onChange={handleChange}
                                        className="h-4 w-4 rounded border-border bg-background text-[#00AEEF] focus:ring-[#00AEEF]/40"
                                    />
                                    <label htmlFor="is_auction" className="text-sm font-medium text-foreground flex items-center gap-2">
                                        <Gavel className="h-4 w-4 text-[#00AEEF]" />
                                        This is an Auction Booking
                                    </label>
                                </div>
                                <div>
                                    <FormLabel>Notes</FormLabel>
                                    <Textarea 
                                        name="notes"
                                        value={form.notes} 
                                        onChange={handleChange}
                                        placeholder="Additional notes..."
                                        error={errors.notes}
                                    />
                                </div>
                            </div>
                        </SectionCard>
                    </div>

                    {/* Vehicles */}
                    <SectionCard title="Vehicles" icon={Car} badge={totalVehicles}>
                        <div className="space-y-4">
                            {form.vehicles?.length > 0 ? (
                                form.vehicles.map((vehicle, index) => (
                                    <VehicleBlock
                                        key={index}
                                        index={index}
                                        total={form.vehicles?.length || 0}
                                        vehicle={vehicle}
                                        onChange={(v) => handleVehicleChange(index, '', v)}
                                        onRemove={() => removeVehicle(index)}
                                        errors={errors}
                                    />
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Car className="h-12 w-12 mx-auto text-muted-foreground/30" />
                                    <p className="mt-2">No vehicles added yet</p>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={addVehicle}
                                className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-border py-4 text-sm font-medium text-muted-foreground hover:border-[#00AEEF] hover:text-[#00AEEF] transition-all hover:bg-[#00AEEF]/5"
                            >
                                <Plus className="h-4 w-4" /> Add Another Vehicle
                            </button>
                        </div>
                    </SectionCard>

                    {/* Pickup & Delivery */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <AddressBlock 
                            type="pickup" 
                            address={form.pickup} 
                            onChange={(addr) => setForm(prev => ({ ...prev, pickup: addr }))}
                            errors={errors}
                        />
                        <AddressBlock 
                            type="delivery" 
                            address={form.delivery} 
                            onChange={(addr) => setForm(prev => ({ ...prev, delivery: addr }))}
                            errors={errors}
                        />
                    </div>

                    {/* Auction Details */}
                    {form.is_auction && (
                        <SectionCard title="Auction Details" icon={Gavel}>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <FormLabel>Auction Name</FormLabel>
                                    <Input 
                                        name="auction.auction_name"
                                        value={form.auction.auction_name} 
                                        onChange={handleChange}
                                        placeholder="e.g. Manheim"
                                    />
                                </div>
                                <div>
                                    <FormLabel>Buyer Name</FormLabel>
                                    <Input 
                                        name="auction.buyer_name"
                                        value={form.auction.buyer_name} 
                                        onChange={handleChange}
                                        placeholder="Buyer name"
                                    />
                                </div>
                                <div>
                                    <FormLabel>Buyer Number</FormLabel>
                                    <Input 
                                        name="auction.buyer_number"
                                        value={form.auction.buyer_number} 
                                        onChange={handleChange}
                                        placeholder="Buyer number"
                                    />
                                </div>
                                <div>
                                    <FormLabel>Stock Number</FormLabel>
                                    <Input 
                                        name="auction.stock_number"
                                        value={form.auction.stock_number} 
                                        onChange={handleChange}
                                        placeholder="Stock number"
                                    />
                                </div>
                                <div>
                                    <FormLabel>Gate Pass Number</FormLabel>
                                    <Input 
                                        name="auction.gate_pass_number"
                                        value={form.auction.gate_pass_number} 
                                        onChange={handleChange}
                                        placeholder="Gate pass number"
                                    />
                                </div>
                                <div>
                                    <FormLabel>Gate PIN</FormLabel>
                                    <Input 
                                        name="auction.gate_pin"
                                        value={form.auction.gate_pin} 
                                        onChange={handleChange}
                                        placeholder="Gate PIN"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <FormLabel>Additional Info</FormLabel>
                                    <Input 
                                        name="auction.additional_info"
                                        value={form.auction.additional_info} 
                                        onChange={handleChange}
                                        placeholder="Any additional auction details..."
                                    />
                                </div>
                            </div>
                        </SectionCard>
                    )}

                    {/* Form Actions */}
                    <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href={`/sales/orders/${booking.id}`}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border hover:bg-muted transition-all text-sm font-medium text-foreground"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Details
                        </Link>
                        <Link
                            href="/sales/orders"
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border hover:bg-muted transition-all text-sm font-medium text-foreground"
                        >
                            <X className="h-4 w-4" />
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${submitting ? 'animate-spin' : ''}`} />
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    )
}