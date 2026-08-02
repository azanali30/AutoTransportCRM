// resources/js/Pages/dispatch/edit-booking.tsx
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
} from 'lucide-react';
import { useState, useEffect } from 'react';

// ✅ Define all required types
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
    created_at: string;
    updated_at: string;
    carrier_name?: string | null;
    customer?: { id: number; name: string; phone: string; email: string } | null;
    carrier?: { id: number; company_name: string; phone: string; email?: string } | null;
    pickup_address?: BookingAddress | null;
    delivery_address?: BookingAddress | null;
    vehicles?: BookingVehicle[] | null;
};

type Props = {
    booking: Booking;
    carriers: { id: number; name: string; phone: string; email?: string }[];
    customers: { id: number; name: string; phone: string; email: string }[];
    drivers: { id: number; name: string; email: string }[];
    auth?: { user?: { id: number; name: string; email: string } };
};

const formatAmount = (amount: any): string => {
    const num = Number(amount);
    return isNaN(num) ? '0.00' : num.toFixed(2);
};

const defaultVehicle: BookingVehicle = {
    id: 0,
    brand: '',
    model: '',
    make_year: '',
    vin: '',
    license_number: '',
    color: '',
    brakes: '',
    running_condition: '',
    rails: '',
    powered_by: '',
    additional_info: '',
};

// ✅ Helper function to normalize dispatch status
function normalizeDispatchStatus(status: string): string {
    if (!status) return 'pending';
    const lower = status.toLowerCase();
    
    const mapping: Record<string, string> = {
        'pending': 'pending',
        'listed': 'listed',
        'dispatched': 'dispatched',
        'assigned': 'dispatched',
        'in_transit': 'dispatched',
        'in transit': 'dispatched',
        'picked_up': 'picked_up',
        'picked up': 'picked_up',
        'pickedup': 'picked_up',
        'delivered': 'delivered',
        'completed': 'delivered',
        'cancelled': 'cancelled',
    };
    
    return mapping[lower] || lower;
}

// ✅ Function to map dispatch_status to request_status (for display only)
function mapDispatchToRequestStatus(dispatchStatus: string): string {
    if (!dispatchStatus) return 'Pending';
    
    const normalized = normalizeDispatchStatus(dispatchStatus);
    
    // ✅ Only map for display - don't save these values to database
    const mapping: Record<string, string> = {
        'listed': 'In Progress',  // Only for display
        'dispatched': 'In Progress', // Only for display
        'picked_up': 'In Progress', // Only for display
        'delivered': 'Completed', // Only for display
        'cancelled': 'Cancelled',
        'pending': 'Pending',
    };
    
    return mapping[normalized] || 'Pending';
}

export default function DispatcherEditBooking({ booking, carriers, customers, drivers, auth }: Props) {
    const initialVehicles = Array.isArray(booking.vehicles) && booking.vehicles.length > 0
        ? booking.vehicles
        : [{ ...defaultVehicle }];

    // ✅ Display mapped status but keep original for saving
    const displayRequestStatus = mapDispatchToRequestStatus(booking.dispatch_status || '');

    const [form, setForm] = useState({
        customer_id: booking.customer_id || '',
        payment_mode: booking.payment_mode || '',
        truck_type: booking.truck_type || '',
        sales_amount: booking.sales_amount || '',
        dispatcher_amount: booking.dispatcher_amount || '',
        driver_amount: booking.driver_amount || '',
        request_status: booking.request_status || 'Pending', // ✅ Keep original for saving
        display_request_status: displayRequestStatus, // ✅ For display only
        deal_status: booking.deal_status || 'Open',
        is_auction: booking.is_auction || false,
        notes: booking.notes || '',
        carrier_id: booking.carrier_id || '',
        driver_id: booking.driver_id || '',
        dispatch_status: booking.dispatch_status || 'pending',
        dispatch_date: booking.dispatch_date || '',
        estimated_pickup: booking.estimated_pickup || '',
        estimated_delivery: booking.estimated_delivery || '',
        carrier_rate: booking.carrier_rate || '',
        broker_fee: booking.broker_fee || '',
        dispatcher_notes: booking.dispatcher_notes || '',
        approved_by: booking.approved_by || null,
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
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [selectedCarrier, setSelectedCarrier] = useState<any>(null);
    const [previousStatus, setPreviousStatus] = useState(booking.request_status);

    const salesAmount = Number(form.sales_amount) || 0;
    const driverAmount = Number(form.driver_amount) || 0;
    const dispatcherAmount = salesAmount - driverAmount;
    const profit = dispatcherAmount;

    useEffect(() => {
        if (form.carrier_id) {
            const carrier = carriers.find(c => String(c.id) === String(form.carrier_id));
            setSelectedCarrier(carrier || null);
        } else {
            setSelectedCarrier(null);
        }
    }, [form.carrier_id, carriers]);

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

        // ✅ Keep the original request_status for saving
        const submitData = {
            ...form,
            // Remove display field before saving
            display_request_status: undefined,
            dispatcher_amount: dispatcherAmount >= 0 ? dispatcherAmount : 0,
            approved_by: form.request_status === 'Approved' ? (auth?.user?.id || null) : null,
        };

        router.put(`/dispatch/bookings/${booking.id}`, submitData, {
            onSuccess: () => {
                setSubmitting(false);
                router.visit(`/dispatch/bookings/${booking.id}`);
            },
            onError: (errors) => {
                setSubmitting(false);
                setErrors(errors);
            },
        });
    };

    // ✅ Only these statuses are saved to database
    const statusOptions = [
        { value: 'Pending', label: 'Pending' },
        { value: 'Approved', label: 'Approved' },
        { value: 'Rejected', label: 'Rejected' },
        { value: 'Completed', label: 'Completed' },
        { value: 'Cancelled', label: 'Cancelled' },
    ];

    const dispatchStatusOptions = [
        { value: 'pending', label: 'Pending' },
        { value: 'listed', label: 'Listed' },
        { value: 'dispatched', label: 'Dispatched' },
        { value: 'picked_up', label: 'Picked Up' },
        { value: 'delivered', label: 'Delivered' },
        { value: 'cancelled', label: 'Cancelled' },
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

    return (
        <>
            <Head title={`Edit Booking #${booking.reference}`} />
            <div className="flex flex-col gap-5 p-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <Link
                                href={`/dispatch/bookings/${booking.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <p className="text-xs text-muted-foreground mb-0.5">
                                    Home / Dispatcher / <Link href="/dispatch/bookings" className="hover:text-foreground">Bookings</Link> / 
                                    <Link href={`/dispatch/bookings/${booking.id}`} className="hover:text-foreground"> #{booking.reference}</Link> / 
                                    <span className="font-medium text-foreground"> Edit</span>
                                </p>
                                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Edit Booking #{booking.reference}
                                </h1>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link
                            href={`/dispatch/bookings/${booking.id}`}
                            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <X className="h-4 w-4" /> Cancel
                        </Link>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${submitting ? 'animate-spin' : ''}`} />
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Customer & Vehicle */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <User className="h-4 w-4 text-[#00AEEF]" />
                                    Customer Information
                                </h2>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Customer *
                                    </label>
                                    <select
                                        name="customer_id"
                                        value={form.customer_id}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    >
                                        <option value="">Select customer...</option>
                                        {customers.map(customer => (
                                            <option key={customer.id} value={customer.id}>
                                                {customer.name} - {customer.phone}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.customer_id && (
                                        <p className="text-xs text-red-500 mt-1">{errors.customer_id}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Payment Mode
                                    </label>
                                    <select
                                        name="payment_mode"
                                        value={form.payment_mode || ''}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    >
                                        <option value="">Select payment mode...</option>
                                        <option value="Zelle">Zelle</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <Truck className="h-4 w-4 text-purple-500" />
                                    Vehicle Details
                                </h2>
                                <button
                                    type="button"
                                    onClick={addVehicle}
                                    className="text-xs text-[#00AEEF] hover:underline"
                                >
                                    + Add Vehicle
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Truck Type
                                    </label>
                                    <select
                                        name="truck_type"
                                        value={form.truck_type || ''}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    >
                                        <option value="">Select type...</option>
                                        {truckTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                {(form.vehicles || []).map((vehicle, index) => (
                                    <div key={index} className="p-3 rounded-lg border border-border/50 bg-muted/20">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-xs font-medium text-muted-foreground">Vehicle #{index + 1}</span>
                                            {(form.vehicles || []).length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeVehicle(index)}
                                                    className="text-xs text-red-500 hover:text-red-600"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                placeholder="Brand"
                                                value={vehicle.brand || ''}
                                                onChange={(e) => handleVehicleChange(index, 'brand', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                            <input
                                                placeholder="Model"
                                                value={vehicle.model || ''}
                                                onChange={(e) => handleVehicleChange(index, 'model', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                            <input
                                                placeholder="Year"
                                                value={vehicle.make_year || ''}
                                                onChange={(e) => handleVehicleChange(index, 'make_year', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                            <input
                                                placeholder="VIN"
                                                value={vehicle.vin || ''}
                                                onChange={(e) => handleVehicleChange(index, 'vin', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                            <input
                                                placeholder="License Plate"
                                                value={vehicle.license_number || ''}
                                                onChange={(e) => handleVehicleChange(index, 'license_number', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                            <input
                                                placeholder="Color"
                                                value={vehicle.color || ''}
                                                onChange={(e) => handleVehicleChange(index, 'color', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 mt-2">
                                            <select
                                                value={vehicle.brakes || ''}
                                                onChange={(e) => handleVehicleChange(index, 'brakes', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                <option value="">Brakes</option>
                                                <option value="Working">Working</option>
                                                <option value="Not Working">Not Working</option>
                                            </select>
                                            <select
                                                value={vehicle.running_condition || ''}
                                                onChange={(e) => handleVehicleChange(index, 'running_condition', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                <option value="">Condition</option>
                                                <option value="Runs & Drives">Runs & Drives</option>
                                                <option value="Runs Only">Runs Only</option>
                                                <option value="Inoperable">Inoperable</option>
                                            </select>
                                            <select
                                                value={vehicle.powered_by || ''}
                                                onChange={(e) => handleVehicleChange(index, 'powered_by', e.target.value)}
                                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            >
                                                <option value="">Powered By</option>
                                                <option value="Gas">Gas</option>
                                                <option value="Diesel">Diesel</option>
                                                <option value="Electric">Electric</option>
                                                <option value="Hybrid">Hybrid</option>
                                            </select>
                                        </div>
                                        <div className="mt-2">
                                            <input
                                                placeholder="Additional Info"
                                                value={vehicle.additional_info || ''}
                                                onChange={(e) => handleVehicleChange(index, 'additional_info', e.target.value)}
                                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Pickup & Delivery */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-green-500" />
                                    Pickup Location
                                </h2>
                            </div>
                            <div className="p-6 space-y-3">
                                <input
                                    name="pickup.contact_name"
                                    placeholder="Contact Name *"
                                    value={form.pickup.contact_name}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    required
                                />
                                <input
                                    name="pickup.phone_primary"
                                    placeholder="Phone *"
                                    value={form.pickup.phone_primary}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    required
                                />
                                <input
                                    name="pickup.address"
                                    placeholder="Address"
                                    value={form.pickup.address}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        name="pickup.city"
                                        placeholder="City *"
                                        value={form.pickup.city}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    />
                                    <input
                                        name="pickup.state"
                                        placeholder="State *"
                                        value={form.pickup.state}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-blue-500" />
                                    Delivery Location
                                </h2>
                            </div>
                            <div className="p-6 space-y-3">
                                <input
                                    name="delivery.contact_name"
                                    placeholder="Contact Name *"
                                    value={form.delivery.contact_name}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    required
                                />
                                <input
                                    name="delivery.phone_primary"
                                    placeholder="Phone *"
                                    value={form.delivery.phone_primary}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    required
                                />
                                <input
                                    name="delivery.address"
                                    placeholder="Address"
                                    value={form.delivery.address}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        name="delivery.city"
                                        placeholder="City *"
                                        value={form.delivery.city}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    />
                                    <input
                                        name="delivery.state"
                                        placeholder="State *"
                                        value={form.delivery.state}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Carrier & Pricing */}
                    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-border bg-muted/30">
                            <h2 className="text-sm font-semibold flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-green-500" />
                                Carrier & Pricing
                            </h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Sales Amount ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="sales_amount"
                                        value={form.sales_amount}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Driver Amount ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="driver_amount"
                                        value={form.driver_amount}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Your Profit ($)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={dispatcherAmount >= 0 ? dispatcherAmount : 0}
                                            readOnly
                                            className="w-full rounded-lg border border-green-300 bg-green-50 dark:bg-green-900/20 px-3 py-2 text-sm font-semibold text-green-700 dark:text-green-400 focus:outline-none"
                                            placeholder="0.00"
                                            step="0.01"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-green-600 dark:text-green-400">
                                            Auto
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                    Assign Carrier
                                </label>
                                <select
                                    name="carrier_id"
                                    value={form.carrier_id}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                >
                                    <option value="">Select carrier...</option>
                                    {carriers.map(carrier => (
                                        <option key={carrier.id} value={carrier.id}>
                                            {carrier.name} {carrier.phone ? `- ${carrier.phone}` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedCarrier && (
                                <div className="mt-3 p-3 rounded-lg border border-[#00AEEF]/30 bg-[#00AEEF]/5">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Truck className="h-4 w-4 text-[#00AEEF]" />
                                        <span className="text-sm font-medium text-foreground">Assigned Carrier</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">Name:</span>
                                            <span className="font-medium ml-1">{selectedCarrier.name}</span>
                                        </div>
                                        {selectedCarrier.phone && (
                                            <div>
                                                <span className="text-muted-foreground">Phone:</span>
                                                <span className="font-medium ml-1">{selectedCarrier.phone}</span>
                                            </div>
                                        )}
                                        {selectedCarrier.email && (
                                            <div>
                                                <span className="text-muted-foreground">Email:</span>
                                                <span className="font-medium ml-1">{selectedCarrier.email}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Carrier Rate ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="carrier_rate"
                                        value={form.carrier_rate || ''}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Broker Fee ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="broker_fee"
                                        value={form.broker_fee || ''}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-blue-500" />
                                    Status
                                </h2>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Order Status (Actual)
                                    </label>
                                    <select
                                        name="request_status"
                                        value={form.request_status || 'Pending'}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    >
                                        {statusOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    {form.request_status === 'Approved' && form.approved_by && (
                                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                            <CheckCircle className="h-3 w-3" />
                                            Approved by: {auth?.user?.name || 'Current User'}
                                        </p>
                                    )}
                                    {/* ✅ Show mapped status for display */}
                                    <div className="mt-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200">
                                        <p className="text-xs text-blue-700 dark:text-blue-400">
                                            <span className="font-semibold">Display Status:</span>{' '}
                                            {mapDispatchToRequestStatus(form.dispatch_status || '')}
                                            <span className="ml-2 text-xs opacity-70">(Based on Dispatch Status)</span>
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Dispatch Status
                                    </label>
                                    <select
                                        name="dispatch_status"
                                        value={form.dispatch_status || 'pending'}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    >
                                        {dispatchStatusOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/30">
                                <h2 className="text-sm font-semibold flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-gray-500" />
                                    Additional Notes
                                </h2>
                            </div>
                            <div className="p-6">
                                <textarea
                                    name="notes"
                                    value={form.notes || ''}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-none"
                                    placeholder="Add any additional notes..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <Link
                            href={`/dispatch/bookings/${booking.id}`}
                            className="px-6 py-2.5 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                            style={{ background: '#00AEEF' }}
                        >
                            <Save className={`h-4 w-4 ${submitting ? 'animate-spin' : ''}`} />
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}