import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    Printer,
    Download,
    Mail,
    Phone,
    MapPin,
    Calendar,
    User,
    Building2,
    Truck,
    Package,
    CreditCard,
    DollarSign,
    Clock,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    FileText,
    MapPinned,
    Car,
    Info,
    Tag,
    Hash,
    Key,
    Check,
    Copy,
    TrendingUp,
    TrendingDown,
    Minus,
    Banknote,
    Receipt,
    Shield,
    Navigation2,
    Wallet,
    Gavel,
} from 'lucide-react';
import { useState } from 'react';

// ── Types ──────────────────────────────────────────────────────

type Address = {
    id: number;
    type: 'pickup' | 'delivery';
    contact_name: string;
    email: string | null;
    phone_primary: string;
    phone_secondary: string | null;
    zip_code: string | null;
    state: string | null;
    city: string | null;
    location: string | null;
    address: string | null;
    scheduled_at: string | null;
};

type Vehicle = {
    id: number;
    brand: string;
    model: string;
    make_year: string;
    vin: string | null;
    licence_number: string | null;
    color: string | null;
    brakes: string;
    running_condition: string;
    rolls: string;
    powered_by: string;
    additional_info: string | null;
};

type AuctionDetail = {
    id: number;
    auction_name: string | null;
    buyer_name: string | null;
    buyer_number: string | null;
    stock_number: string | null;
    gate_pass_number: string | null;
    gate_pin: string | null;
    pickup_slip_number: string | null;
    additional_info: string | null;
};

type Booking = {
    id: number;
    reference: string;
    customer: {
        id: number;
        name: string;
        phone: string | null;
        email: string | null;
    } | null;
    booked_by: {
        id: number;
        name: string;
        email: string | null;
    } | null;
    approved_by: {
        id: number;
        name: string;
        email: string | null;
    } | null;
    payment_mode: string;
    truck_type: string;
    sales_amount: string;
    dispatcher_amount: string | null;
    driver_amount: string | null;
    request_status: string;
    deal_status: string;
    dispatch_status: string;
    is_auction: boolean;
    notes: string | null;
    created_at: string;
    updated_at: string;
    pickup_address: Address | null;
    delivery_address: Address | null;
    vehicles: Vehicle[];
    auction_details: AuctionDetail | null;
    carrier_name: string | null;
    dispatch_date: string | null;
    estimated_pickup: string | null;
    estimated_delivery: string | null;
};

type Props = {
    booking: Booking;
    auth?: {
        user: any;
        role: string;
        isAdmin: boolean;
        isDispatcher: boolean;
        isSalesAgent: boolean;
    };
};

// ── Status Normalization ──────────────────────────────────────
// Normalizes any status string coming from the database ("in_transit",
// "IN-TRANSIT", " In Transit ") into a consistent lookup key, so a DB value
// that doesn't exactly match a hardcoded key still resolves to the right
// badge instead of silently falling back to a default every time.
function normalizeStatus(status?: string | null): string {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

function normalizeDispatchStatus(status?: string | null): string {
    const key = normalizeStatus(status);
    const mapping: Record<string, string> = {
        'pending': 'listed',
        'listed': 'listed',
        'assigned': 'dispatched',
        'dispatched': 'dispatched',
        'in transit': 'dispatched',
        'picked up': 'picked up',
        'delivered': 'delivered',
        'completed': 'delivered',
        'cancelled': 'cancelled',
        'canceled': 'cancelled',
    };

    return mapping[key] || (key || 'listed');
}

// ── Status Styles (light-theme, matches admin bookings pages) ────

const requestStatusStyle: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'pending': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Pending' },
    'approved': { bg: '#f0fdf4', color: '#16a34a', icon: CheckCircle, label: 'Approved' },
    'rejected': { bg: '#fef2f2', color: '#dc2626', icon: AlertCircle, label: 'Rejected' },
    'completed': { bg: '#eff6ff', color: '#2563eb', icon: CheckCircle, label: 'Completed' },
};

const dealStatusStyle: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'open': { bg: '#eff6ff', color: '#3b82f6', icon: Tag, label: 'Open' },
    'won': { bg: '#f0fdf4', color: '#16a34a', icon: CheckCircle, label: 'Won' },
    'lost': { bg: '#fef2f2', color: '#dc2626', icon: AlertCircle, label: 'Lost' },
    'on hold': { bg: '#fff7ed', color: '#ea580c', icon: Clock, label: 'On Hold' },
};

const dispatchStatusStyle: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'listed': { bg: '#eff6ff', color: '#3b82f6', icon: Package, label: 'Listed' },
    'dispatched': { bg: '#fef3c7', color: '#d97706', icon: Truck, label: 'Dispatched' },
    'picked up': { bg: '#e0f2fe', color: '#0284c7', icon: CheckCircle, label: 'Picked Up' },
    'delivered': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Delivered' },
    'cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
};

// ── Status Badge Components ───────────────────────────────────

function StatusBadge({ status, type }: { status: string; type: 'request' | 'deal' }) {
    const styles = type === 'request' ? requestStatusStyle : dealStatusStyle;
    const key = normalizeStatus(status);
    // ✅ Unrecognized values show the REAL status text in a neutral badge
    // instead of being silently dropped/forced to a default.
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
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

function DispatchStatusBadge({ status }: { status: string }) {
    const key = normalizeDispatchStatus(status);
    const style = dispatchStatusStyle[key] ?? {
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
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

// ── Section wrapper + row, matching /admin/bookings/show.tsx ─────

function InfoCard({ title, icon: Icon, children, badge }: {
    title: string;
    icon?: any;
    children: React.ReactNode;
    badge?: string | number;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    {Icon && <Icon className="h-4 w-4" />}
                    {title}
                </h3>
                {badge !== undefined && (
                    <span className="rounded-full bg-[#00AEEF]/10 px-3 py-1 text-xs font-semibold text-[#00AEEF]">
                        {badge}
                    </span>
                )}
            </div>
            {children}
        </div>
    );
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: string | number | null | undefined; icon?: any }) {
    if (!value && value !== 0) {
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

function StatCard({ title, value, icon: Icon, color, subtitle }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    subtitle?: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
                    {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
                </div>
                <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${color}20` }}
                >
                    <Icon className="h-5 w-5" style={{ color }} />
                </div>
            </div>
        </div>
    );
}

// ── Main Component ────────────────────────────────────────────

export default function BookingDetail({ booking, auth }: Props) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    // Check if user can edit (Admin or Dispatcher only)
    const canEdit = auth?.isAdmin || auth?.isDispatcher;

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['booking'],
            onSuccess: () => setIsRefreshing(false),
            onError: () => setIsRefreshing(false)
        });
    };

    const handleCopyReference = () => {
        navigator.clipboard.writeText(booking.reference);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        alert('PDF download functionality will be implemented here');
    };

    const formatDate = (date: string | null) => {
        if (!date) {
return '—';
}

        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount: string | number | null) => {
        if (!amount) {
return '$0.00';
}

        return `$${Number(amount).toFixed(2)}`;
    };

    const formatAddress = (address: Address | null) => {
        if (!address) {
return '—';
}

        const parts = [
            address.address,
            address.city,
            address.state,
            address.zip_code
        ].filter(Boolean);

        return parts.join(', ') || '—';
    };

    // Calculate metrics
const totalVehicles = booking.vehicles?.length || 0;
    const profit = booking.dispatcher_amount ? Number(booking.dispatcher_amount) : null;

    const profitPercentage = profit && booking.sales_amount
    ? ((profit / Number(booking.sales_amount)) * 100).toFixed(1)
    : null;

    return (
        <>
            <Head title={`Booking #${booking.reference} - Details`} />
            <div className="flex flex-col gap-5 p-6 max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                            <Link href="/sales/orders" className="hover:text-foreground transition-colors">
                                Bookings
                            </Link>
                            <span>/</span>
                            <span className="font-medium text-foreground">{booking.reference}</span>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                                {booking.reference}
                                <button
                                    onClick={handleCopyReference}
                                    className="group inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                                    title="Copy reference"
                                >
                                    {isCopied ? (
                                        <Check className="h-4 w-4 text-green-600" />
                                    ) : (
                                        <Copy className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                                    )}
                                </button>
                            </h1>
                            <div className="flex items-center gap-2 flex-wrap">
                                <StatusBadge status={booking.request_status} type="request" />
                                <StatusBadge status={booking.deal_status} type="deal" />
                                <DispatchStatusBadge status={booking.dispatch_status || 'listed'} />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted transition-all disabled:opacity-50 flex-1 md:flex-none justify-center"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <button
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted transition-all flex-1 md:flex-none justify-center"
                        >
                            <Printer className="h-4 w-4" />
                            Print
                        </button>
                        <button
                            onClick={handleDownload}
                            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted transition-all flex-1 md:flex-none justify-center"
                        >
                            <Download className="h-4 w-4" />
                            PDF
                        </button>
                        {/* ✅ Edit button - Only visible to Admin and Dispatcher */}
                        {canEdit && (
                            <Link
                                href={`/sales/orders/${booking.id}/edit`}
                                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity flex-1 md:flex-none justify-center"
                                style={{ background: '#00AEEF' }}
                            >
                                <Edit className="h-4 w-4" />
                                Edit
                            </Link>
                        )}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard title="Vehicles" value={totalVehicles} icon={Car} color="#00AEEF" />
                    <StatCard title="Sales Amount" value={formatCurrency(booking.sales_amount)} icon={DollarSign} color="#10b981" />
                    <StatCard
                        title="Profit"
                        value={profit !== null ? formatCurrency(profit) : '—'}
                        subtitle={profitPercentage ? `${profitPercentage}%` : undefined}
                        icon={profit && profit > 0 ? TrendingUp : profit && profit < 0 ? TrendingDown : Minus}
                        color={profit && profit > 0 ? '#059669' : profit && profit < 0 ? '#dc2626' : '#6b7280'}
                    />
                    <StatCard
                        title="Payment"
                        value={booking.payment_mode || '—'}
                        subtitle={`Truck: ${booking.truck_type || '—'}`}
                        icon={CreditCard}
                        color="#8b5cf6"
                    />
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* Customer Information */}
                        <InfoCard title="Customer Information" icon={User}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <InfoRow label="Customer" value={booking.customer?.name} icon={User} />
                                <InfoRow label="Email" value={booking.customer?.email} icon={Mail} />
                                <InfoRow label="Phone" value={booking.customer?.phone} icon={Phone} />
                                <InfoRow label="Booked On" value={formatDate(booking.created_at)} icon={Calendar} />
                            </div>
                        </InfoCard>

                        {/* Financial Summary */}
                        <InfoCard title="Financial Summary" icon={Receipt}>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <InfoRow label="Sales Amount" value={formatCurrency(booking.sales_amount)} icon={DollarSign} />
                                <InfoRow label="Dispatcher Amount" value={formatCurrency(booking.dispatcher_amount)} icon={Banknote} />
                                <InfoRow label="Driver Amount" value={formatCurrency(booking.driver_amount)} icon={Wallet} />
                            </div>
                            {booking.notes && (
                                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <div className="flex items-start gap-3">
                                        <FileText className="h-5 w-5 text-amber-600 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-medium text-amber-700 uppercase tracking-wider">Notes</p>
                                            <p className="text-sm text-amber-900 mt-0.5">{booking.notes}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </InfoCard>

                        {/* Vehicles */}
                        <InfoCard title="Vehicles" icon={Car} badge={totalVehicles}>
                            <div className="space-y-4">
                                {booking.vehicles?.length > 0 ? (
                                    booking.vehicles.map((vehicle, index) => (
                                        <div
                                            key={vehicle.id || index}
                                            className="rounded-xl border border-border bg-background p-4"
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00AEEF]/10 text-[#00AEEF]">
                                                        <Car className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-foreground">
                                                            {vehicle.brand} {vehicle.model}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {vehicle.make_year} • #{index + 1}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                                    {vehicle.running_condition}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                                <InfoRow label="VIN" value={vehicle.vin} />
                                                <InfoRow label="License" value={vehicle.licence_number} />
                                                <InfoRow label="Color" value={vehicle.color} />
                                                <InfoRow label="Brakes" value={vehicle.brakes} />
                                                <InfoRow label="Rolls" value={vehicle.rolls} />
                                                <InfoRow label="Powered By" value={vehicle.powered_by} />
                                                {vehicle.additional_info && (
                                                    <div className="col-span-2">
                                                        <InfoRow label="Additional Info" value={vehicle.additional_info} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <Car className="h-12 w-12 mx-auto text-muted-foreground/30" />
                                        <p className="mt-2 text-sm">No vehicles added to this booking</p>
                                    </div>
                                )}
                            </div>
                        </InfoCard>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">

                        {/* Pickup Location */}
                        <InfoCard title="Pickup Location" icon={MapPinned}>
                            {booking.pickup_address ? (
                                <div>
                                    <InfoRow label="Contact" value={booking.pickup_address.contact_name} icon={User} />
                                    <InfoRow label="Phone" value={booking.pickup_address.phone_primary} icon={Phone} />
                                    {booking.pickup_address.email && (
                                        <InfoRow label="Email" value={booking.pickup_address.email} icon={Mail} />
                                    )}
                                    <InfoRow label="Address" value={formatAddress(booking.pickup_address)} icon={MapPin} />
                                    {booking.pickup_address.scheduled_at && (
                                        <InfoRow label="Scheduled" value={formatDate(booking.pickup_address.scheduled_at)} icon={Calendar} />
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-muted-foreground">
                                    <MapPinned className="h-10 w-10 mx-auto text-muted-foreground/30" />
                                    <p className="mt-2 text-sm">No pickup location specified</p>
                                </div>
                            )}
                        </InfoCard>

                        {/* Delivery Location */}
                        <InfoCard title="Delivery Location" icon={Navigation2}>
                            {booking.delivery_address ? (
                                <div>
                                    <InfoRow label="Contact" value={booking.delivery_address.contact_name} icon={User} />
                                    <InfoRow label="Phone" value={booking.delivery_address.phone_primary} icon={Phone} />
                                    {booking.delivery_address.email && (
                                        <InfoRow label="Email" value={booking.delivery_address.email} icon={Mail} />
                                    )}
                                    <InfoRow label="Address" value={formatAddress(booking.delivery_address)} icon={MapPin} />
                                    {booking.delivery_address.scheduled_at && (
                                        <InfoRow label="Scheduled" value={formatDate(booking.delivery_address.scheduled_at)} icon={Calendar} />
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-muted-foreground">
                                    <Navigation2 className="h-10 w-10 mx-auto text-muted-foreground/30" />
                                    <p className="mt-2 text-sm">No delivery location specified</p>
                                </div>
                            )}
                        </InfoCard>

                        {/* Carrier Information */}
                        {(booking.carrier_name || booking.dispatch_date || booking.estimated_pickup || booking.estimated_delivery) && (
                            <InfoCard title="Carrier Information" icon={Truck}>
                                <div>
                                    {booking.carrier_name && (
                                        <InfoRow label="Carrier" value={booking.carrier_name} icon={Building2} />
                                    )}
                                    {booking.dispatch_date && (
                                        <InfoRow label="Dispatch Date" value={formatDate(booking.dispatch_date)} icon={Calendar} />
                                    )}
                                    {booking.estimated_pickup && (
                                        <InfoRow label="Est. Pickup" value={formatDate(booking.estimated_pickup)} icon={Clock} />
                                    )}
                                    {booking.estimated_delivery && (
                                        <InfoRow label="Est. Delivery" value={formatDate(booking.estimated_delivery)} icon={Clock} />
                                    )}
                                </div>
                            </InfoCard>
                        )}

                        {/* Auction Details */}
                        {booking.is_auction && booking.auction_details && (
                            <InfoCard title="Auction Details" icon={Gavel}>
                                <div>
                                    {booking.auction_details.auction_name && (
                                        <InfoRow label="Auction Name" value={booking.auction_details.auction_name} icon={Building2} />
                                    )}
                                    {booking.auction_details.buyer_name && (
                                        <InfoRow label="Buyer" value={booking.auction_details.buyer_name} icon={User} />
                                    )}
                                    {booking.auction_details.buyer_number && (
                                        <InfoRow label="Buyer Number" value={booking.auction_details.buyer_number} icon={Phone} />
                                    )}
                                    {booking.auction_details.stock_number && (
                                        <InfoRow label="Stock Number" value={booking.auction_details.stock_number} icon={Hash} />
                                    )}
                                    {booking.auction_details.gate_pass_number && (
                                        <InfoRow label="Gate Pass" value={booking.auction_details.gate_pass_number} icon={Tag} />
                                    )}
                                    {booking.auction_details.gate_pin && (
                                        <InfoRow label="Gate PIN" value={booking.auction_details.gate_pin} icon={Key} />
                                    )}
                                </div>
                            </InfoCard>
                        )}

                        {/* Booking Metadata */}
                        <InfoCard title="Booking Metadata" icon={Info}>
                            <div>
                                <InfoRow label="Created" value={formatDate(booking.created_at)} icon={Calendar} />
                                <InfoRow label="Last Updated" value={formatDate(booking.updated_at)} icon={RefreshCw} />
                                <InfoRow label="Booked By" value={booking.booked_by?.name || '—'} icon={User} />
                                <InfoRow label="Approved By" value={booking.approved_by?.name || '—'} icon={Shield} />
                            </div>
                        </InfoCard>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-border">
                    <Link
                        href="/sales/orders"
                        className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-border hover:bg-muted transition-all text-sm font-medium text-muted-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Bookings
                    </Link>
                    {/* ✅ Edit button - Only visible to Admin and Dispatcher */}
                    {canEdit && (
                        <Link
                            href={`/sales/orders/${booking.id}/edit`}
                            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 shadow-sm"
                            style={{ background: '#00AEEF' }}
                        >
                            <Edit className="h-4 w-4" />
                            Edit Booking
                        </Link>
                    )}
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    .print-break {
                        page-break-before: always;
                    }
                    .shadow-sm, .shadow-md, .shadow-lg {
                        box-shadow: none !important;
                    }
                }
            `}</style>
        </>
    );
}