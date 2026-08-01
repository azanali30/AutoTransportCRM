// resources/js/Pages/sales/orders/show.tsx
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Truck,
    MapPin,
    User,
    Phone,
    Mail,
    Calendar,
    DollarSign,
    Clock,
    CheckCircle,
    AlertCircle,
    XCircle,
    FileText,
    ClipboardList,
    UserCircle,
    Building,
    Hash,
    Package,
    CreditCard,
    Info,
    Printer,
    RefreshCw,
    Eye,
    Users,
} from 'lucide-react';
import { useState } from 'react';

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

type BookingAuctionDetail = {
    id: number;
    auction_name: string | null;
    buyer_name: string | null;
    buyer_number: string | null;
    stock_number: string | null;
    gate_name: string | null;
    gate_pin: string | null;
    pickup_slip_number: string | null;
    gate_pass_file: string | null;
    pickup_slip_file: string | null;
    additional_info: string | null;
};

type Payment = {
    id: number;
    amount: number;
    status: string;
    payment_method: string;
    created_at: string;
};

type Booking = {
    id: number;
    reference: string;
    customer: {
        id: number;
        name: string;
        phone: string;
        email: string;
    } | null;
    booked_by: { id: number; name: string; email: string } | null;
    approved_by: { id: number; name: string; email: string } | null;
    dispatched_by: { id: number; name: string; email: string } | null;
    driver: { id: number; name: string; email: string } | null;
    carrier: { id: number; company_name: string; phone: string; email: string } | null;
    pickup_address: BookingAddress | null;
    delivery_address: BookingAddress | null;
    vehicles: BookingVehicle[];
    auction_details: BookingAuctionDetail | null;
    payments: Payment[];
    payment_mode: string;
    truck_type: string;
    sales_amount: number;
    dispatcher_amount: number;
    driver_amount: number;
    request_status: string;
    deal_status: string;
    is_auction: boolean;
    notes: string | null;
    dispatcher_notes: string | null;
    dispatch_status: string;
    estimated_pickup: string | null;
    estimated_delivery: string | null;
    carrier_rate: number | null;
    broker_fee: number | null;
    created_at: string;
    updated_at: string;
};

type Props = {
    booking: Booking;
};

// Normalizes any status string coming from the database ("in_transit",
// "IN-TRANSIT", " In Transit ") into a consistent lookup key. Without this,
// a DB value that doesn't exactly match a hardcoded key (different case,
// underscores, hyphens, extra whitespace) silently falls back to the same
// default badge every time — which is why status columns can look "stuck"
// even though the underlying value did change.
function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
        'pending': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Pending' },
        'approved': { bg: '#eff6ff', color: '#3b82f6', icon: CheckCircle, label: 'Approved' },
        'rejected': { bg: '#fee2e2', color: '#dc2626', icon: XCircle, label: 'Rejected' },
        'in transit': { bg: '#dbeafe', color: '#2563eb', icon: Truck, label: 'In Transit' },
        'delivered': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Delivered' },
        'completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
        'cancelled': { bg: '#fee2e2', color: '#dc2626', icon: XCircle, label: 'Cancelled' },
        'canceled': { bg: '#fee2e2', color: '#dc2626', icon: XCircle, label: 'Cancelled' },
    };

    const key = normalizeStatus(status);
    // ✅ Unrecognized values show the REAL status text in a neutral badge
    // instead of being silently forced to "Pending".
    const style = styles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        icon: AlertCircle,
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };
    const Icon = style.icon;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3.5 w-3.5" />
            {style.label}
        </span>
    );
}

function DispatchStatusBadge({ status }: { status: string }) {
    const styles: Record<string, { bg: string; color: string; label: string }> = {
        'pending': { bg: '#fef3c7', color: '#d97706', label: 'Pending' },
        'assigned': { bg: '#dbeafe', color: '#2563eb', label: 'Carrier Assigned' },
        'dispatched': { bg: '#dbeafe', color: '#2563eb', label: 'Dispatched' },
        'picked up': { bg: '#e0f2fe', color: '#0284c7', label: 'Picked Up' },
        'in transit': { bg: '#dbeafe', color: '#2563eb', label: 'In Transit' },
        'delivered': { bg: '#d1fae5', color: '#059669', label: 'Delivered' },
        'completed': { bg: '#d1fae5', color: '#059669', label: 'Completed' },
        'cancelled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
        'canceled': { bg: '#fee2e2', color: '#dc2626', label: 'Cancelled' },
        'on hold': { bg: '#fef3c7', color: '#b91c1c', label: 'On Hold' },
    };

    const key = normalizeStatus(status);
    // ✅ Same fix — real value shows instead of defaulting to "Pending".
    const style = styles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };

    return (
        <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

function DealStatusBadge({ status }: { status: string }) {
    const styles: Record<string, { bg: string; color: string; label: string }> = {
        'open': { bg: '#eff6ff', color: '#3b82f6', label: 'Open' },
        'won': { bg: '#d1fae5', color: '#059669', label: 'Won' },
        'lost': { bg: '#fee2e2', color: '#dc2626', label: 'Lost' },
        'on hold': { bg: '#fef3c7', color: '#d97706', label: 'On Hold' },
    };

    const key = normalizeStatus(status);
    // ✅ Same fix — was defaulting to "Open" for anything unrecognized.
    const style = styles[key] ?? {
        bg: '#f3f4f6',
        color: '#4b5563',
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };

    return (
        <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {style.label}
        </span>
    );
}

function InfoCard({ title, icon: Icon, children }: { title: string; icon?: any; children: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4" />}
                {title}
            </h3>
            {children}
        </div>
    );
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: string | number | null; icon?: any }) {
    if (!value) {
        return null;
    }

    return (
        <div className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
            {Icon && <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />}
            <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-foreground">{value}</p>
            </div>
        </div>
    );
}

export default function SalesOrderShow({ booking }: Props) {
    const [isLoading, setIsLoading] = useState(false);

    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete booking "${booking.reference}"?`)) {
            router.delete(`/sales/orders/${booking.id}`);
        }
    };

    const refreshData = () => {
        setIsLoading(true);
        router.reload({
            only: ['booking'],
            onFinish: () => setIsLoading(false),
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
        }).format(amount || 0);
    };

    // ✅ Payment status is now compared case-insensitively too, so a DB
    // value like "completed" or "COMPLETED" still renders green instead of
    // always falling into the yellow "pending" branch.
    const isPaymentCompleted = (status: string) => normalizeStatus(status) === 'completed';

    // Calculate profit
    const profit = booking.dispatcher_amount || 0;

    return (
        <>
            <Head title={`Booking #${booking.reference}`} />
            <div className="flex flex-col gap-5 p-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <Link
                                href="/sales/orders"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <p className="text-xs text-muted-foreground mb-0.5">
                                    Home / Sales / <Link href="/sales/orders" className="hover:text-foreground">Orders</Link> / 
                                    <span className="font-medium text-foreground"> #{booking.reference}</span>
                                </p>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                        Booking #{booking.reference}
                                    </h1>
                                    <StatusBadge status={booking.request_status} />
                                    <DealStatusBadge status={booking.deal_status} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={refreshData}
                            disabled={isLoading}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <Printer className="h-4 w-4" />
                            Print
                        </button>
                        <Link
                            href={`/sales/orders/${booking.id}/edit`}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Edit className="h-4 w-4" /> Edit
                        </Link>
                        <button
                            onClick={handleDelete}
                            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                        >
                            <Trash2 className="h-4 w-4" /> Delete
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-5">
                        {/* Customer Information */}
                        {booking.customer && (
                            <InfoCard title="Customer Information" icon={UserCircle}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    <InfoRow label="Name" value={booking.customer.name} icon={User} />
                                    <InfoRow label="Phone" value={booking.customer.phone} icon={Phone} />
                                    <InfoRow label="Email" value={booking.customer.email} icon={Mail} />
                                    <InfoRow label="Customer ID" value={`#${booking.customer.id}`} icon={Hash} />
                                </div>
                            </InfoCard>
                        )}

                        {/* Pickup & Delivery */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {booking.pickup_address && (
                                <InfoCard title="Pickup Location" icon={MapPin}>
                                    <InfoRow label="Contact" value={booking.pickup_address.contact_name} icon={User} />
                                    <InfoRow label="Phone" value={booking.pickup_address.phone_primary} icon={Phone} />
                                    <InfoRow label="Address" value={booking.pickup_address.address} icon={MapPin} />
                                    <InfoRow label="City" value={`${booking.pickup_address.city}, ${booking.pickup_address.state}`} icon={Building} />
                                    {booking.pickup_address.scheduled_at && (
                                        <InfoRow label="Scheduled" value={new Date(booking.pickup_address.scheduled_at).toLocaleString()} icon={Calendar} />
                                    )}
                                </InfoCard>
                            )}

                            {booking.delivery_address && (
                                <InfoCard title="Delivery Location" icon={MapPin}>
                                    <InfoRow label="Contact" value={booking.delivery_address.contact_name} icon={User} />
                                    <InfoRow label="Phone" value={booking.delivery_address.phone_primary} icon={Phone} />
                                    <InfoRow label="Address" value={booking.delivery_address.address} icon={MapPin} />
                                    <InfoRow label="City" value={`${booking.delivery_address.city}, ${booking.delivery_address.state}`} icon={Building} />
                                    {booking.delivery_address.scheduled_at && (
                                        <InfoRow label="Scheduled" value={new Date(booking.delivery_address.scheduled_at).toLocaleString()} icon={Calendar} />
                                    )}
                                </InfoCard>
                            )}
                        </div>

                        {/* Vehicles */}
                        {booking.vehicles && booking.vehicles.length > 0 && (
                            <InfoCard title="Vehicles" icon={Truck}>
                                {booking.vehicles.map((vehicle, index) => (
                                    <div key={index} className="border-b border-border/50 last:border-0 py-2">
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                            <InfoRow label="Brand" value={vehicle.brand} />
                                            <InfoRow label="Model" value={vehicle.model} />
                                            <InfoRow label="Year" value={vehicle.make_year} />
                                            <InfoRow label="VIN" value={vehicle.vin} />
                                            <InfoRow label="Color" value={vehicle.color} />
                                            <InfoRow label="Condition" value={vehicle.running_condition} />
                                            <InfoRow label="Brakes" value={vehicle.brakes} />
                                            <InfoRow label="Powered By" value={vehicle.powered_by} />
                                        </div>
                                    </div>
                                ))}
                            </InfoCard>
                        )}

                        {/* Auction Details */}
                        {booking.is_auction && booking.auction_details && (
                            <InfoCard title="Auction Details" icon={FileText}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    <InfoRow label="Auction Name" value={booking.auction_details.auction_name} />
                                    <InfoRow label="Buyer Name" value={booking.auction_details.buyer_name} />
                                    <InfoRow label="Buyer Number" value={booking.auction_details.buyer_number} />
                                    <InfoRow label="Stock Number" value={booking.auction_details.stock_number} />
                                    <InfoRow label="Gate Name" value={booking.auction_details.gate_name} />
                                    <InfoRow label="Gate PIN" value={booking.auction_details.gate_pin} />
                                    <InfoRow label="Pickup Slip" value={booking.auction_details.pickup_slip_number} />
                                </div>
                            </InfoCard>
                        )}

                        {/* Notes */}
                        {booking.notes && (
                            <InfoCard title="Notes" icon={FileText}>
                                <p className="text-sm text-foreground whitespace-pre-wrap">{booking.notes}</p>
                            </InfoCard>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">
                        {/* Booking Summary */}
                        <InfoCard title="Booking Summary" icon={ClipboardList}>
                            <div className="space-y-1">
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Reference</span>
                                    <span className="text-sm font-semibold text-[#00AEEF]">{booking.reference}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Truck Type</span>
                                    <span className="text-sm font-medium">{booking.truck_type || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Payment Mode</span>
                                    <span className="text-sm font-medium">{booking.payment_mode || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Dispatch Status</span>
                                    <span><DispatchStatusBadge status={booking.dispatch_status} /></span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Is Auction</span>
                                    <span className="text-sm font-medium">{booking.is_auction ? 'Yes' : 'No'}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Created</span>
                                    <span className="text-sm text-foreground">{new Date(booking.created_at).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2">
                                    <span className="text-sm text-muted-foreground">Updated</span>
                                    <span className="text-sm text-foreground">{new Date(booking.updated_at).toLocaleString()}</span>
                                </div>
                            </div>
                        </InfoCard>

                        {/* Financial Summary */}
                        <InfoCard title="Financial Summary" icon={DollarSign}>
                            <div className="space-y-1">
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Sales Amount</span>
                                    <span className="text-sm font-semibold">{formatCurrency(booking.sales_amount)}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Dispatcher Amount</span>
                                    <span className="text-sm font-medium">{formatCurrency(booking.dispatcher_amount)}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border/50">
                                    <span className="text-sm text-muted-foreground">Driver Amount</span>
                                    <span className="text-sm font-medium">{formatCurrency(booking.driver_amount)}</span>
                                </div>
                                {booking.carrier_rate && (
                                    <div className="flex justify-between py-2 border-b border-border/50">
                                        <span className="text-sm text-muted-foreground">Carrier Rate</span>
                                        <span className="text-sm font-medium">{formatCurrency(booking.carrier_rate)}</span>
                                    </div>
                                )}
                                {booking.broker_fee && (
                                    <div className="flex justify-between py-2 border-b border-border/50">
                                        <span className="text-sm text-muted-foreground">Broker Fee</span>
                                        <span className="text-sm font-medium">{formatCurrency(booking.broker_fee)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between py-2 border-t border-border/50 mt-1 pt-2">
                                    <span className="text-sm font-semibold">Profit</span>
                                    <span className={`text-sm font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {formatCurrency(profit)}
                                    </span>
                                </div>
                            </div>
                        </InfoCard>

                        {/* Staff Details */}
                        <InfoCard title="Staff Details" icon={Users}>
                            <div className="space-y-1">
                                <InfoRow label="Booked By" value={booking.booked_by?.name} icon={User} />
                                {booking.approved_by && (
                                    <InfoRow label="Approved By" value={booking.approved_by.name} icon={CheckCircle} />
                                )}
                                {booking.dispatched_by && (
                                    <InfoRow label="Dispatched By" value={booking.dispatched_by.name} icon={Truck} />
                                )}
                                {booking.driver && (
                                    <InfoRow label="Driver" value={booking.driver.name} icon={User} />
                                )}
                                {booking.carrier && (
                                    <InfoRow label="Carrier" value={booking.carrier.company_name} icon={Building} />
                                )}
                            </div>
                        </InfoCard>

                        {/* Payments */}
                        {booking.payments && booking.payments.length > 0 && (
                            <InfoCard title="Payments" icon={CreditCard}>
                                {booking.payments.map((payment) => (
                                    <div key={payment.id} className="flex justify-between py-2 border-b border-border/50 last:border-0">
                                        <div>
                                            <span className="text-sm font-medium">{formatCurrency(payment.amount)}</span>
                                            <p className="text-xs text-muted-foreground">{payment.payment_method}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs font-semibold ${isPaymentCompleted(payment.status) ? 'text-green-600' : 'text-yellow-600'}`}>
                                                {payment.status}
                                            </span>
                                            <p className="text-xs text-muted-foreground">{new Date(payment.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </InfoCard>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}