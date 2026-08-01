// resources/js/Pages/admin/invoices/show.tsx
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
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
    Navigation2,
    Wallet,
    Gavel,
    Copy,
    Check,
    X,
    Loader2,
    Shield,
    Receipt,
    Banknote,
    Edit,
} from 'lucide-react';

type Address = {
    id: number;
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

type Invoice = {
    id: number;
    invoice_no: string;
    booking_id: number;
    customer_id: number;
    amount: string;
    tax: string;
    discount: string;
    total_amount: string;
    invoice_date: string | null;
    due_date: string | null;
    payment_method: string | null;
    payment_link: string | null;
    status: string;
    notes: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
    booking: {
        id: number;
        reference: string;
        customer: {
            id: number;
            name: string;
            phone: string | null;
            email: string | null;
        } | null;
        vehicles: Vehicle[];
        pickup_address: Address | null;
        delivery_address: Address | null;
        booked_by: { id: number; name: string } | null;
        approved_by: { id: number; name: string } | null;
        truck_type: string;
        sales_amount: string;
        dispatcher_amount: string | null;
        driver_amount: string | null;
        payment_mode: string;
        notes: string | null;
    } | null;
    customer: {
        id: number;
        name: string;
        email: string | null;
        phone: string | null;
    } | null;
    createdBy?: { id: number; name: string } | null;
};

type Props = {
    invoice: Invoice;
    auth?: {
        user: any;
        role: string;
        isAdmin: boolean;
        isDispatcher: boolean;
    };
};

// ✅ Status Styles matching CRM theme
const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'draft': { bg: '#1e293b', color: '#94a3b8', icon: FileText, label: 'Draft' },
    'sent': { bg: '#1e3a5f', color: '#60a5fa', icon: Clock, label: 'Sent' },
    'pending': { bg: '#3b2a1e', color: '#fbbf24', icon: AlertCircle, label: 'Pending' },
    'partially paid': { bg: '#3b2a1e', color: '#f59e0b', icon: Clock, label: 'Partially Paid' },
    'paid': { bg: '#1a3a2a', color: '#34d399', icon: CheckCircle, label: 'Paid' },
    'overdue': { bg: '#3a1a1a', color: '#f87171', icon: AlertCircle, label: 'Overdue' },
    'cancelled': { bg: '#1e293b', color: '#64748b', icon: X, label: 'Cancelled' },
};

function normalizeStatus(status?: string | null) {
    return (status ?? '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ');
}

function StatusBadge({ status }: { status: string }) {
    const key = normalizeStatus(status);
    const style = statusStyles[key] ?? {
        bg: '#1e293b',
        color: '#94a3b8',
        icon: AlertCircle,
        label: status && status.trim().length > 0 ? status : 'Unknown',
    };
    const Icon = style.icon;

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}>
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

function InfoCard({ icon: Icon, label, value, iconColor = '#00AEEF', className = '' }: {
    icon: any;
    label: string;
    value: string | number | null | undefined;
    iconColor?: string;
    className?: string;
}) {
    return (
        <div className={`flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm min-w-0 ${className}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${iconColor}15`, color: iconColor }}>
                <Icon className="h-5 w-5" />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="text-sm font-semibold text-foreground">{value || '—'}</p>
            </div>
        </div>
    );
}

function SectionCard({ title, icon: Icon, children, badge }: {
    title: string;
    icon?: any;
    children: React.ReactNode;
    badge?: string | number;
}) {
    return (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="border-b border-border bg-card px-6 py-4">
                <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2.5 text-base font-bold text-foreground">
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

export default function AdminInvoiceShow({ invoice, auth }: Props) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(invoice.status);

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['invoice'],
            onSuccess: () => setIsRefreshing(false),
            onError: () => setIsRefreshing(false)
        });
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handlePrint = () => window.print();

    const handleDownloadPDF = () => {
        window.open(`/admin/invoices/${invoice.id}/download-pdf`, '_blank');
    };

    const handleSendEmail = () => {
        if (!invoice.customer?.email) {
            alert('Customer email is required to send invoice.');
            return;
        }
        if (confirm(`Send invoice ${invoice.invoice_no} to ${invoice.customer?.name}?`)) {
            setIsSending(true);
            router.post(`/admin/invoices/${invoice.id}/send-email`, {}, {
                onSuccess: () => {
                    setIsSending(false);
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 5000);
                },
                onError: () => {
                    setIsSending(false);
                    alert('Failed to send invoice. Please try again.');
                }
            });
        }
    };

    const handleUpdateStatus = () => {
        if (selectedStatus === invoice.status) {
            alert('Status is already set to ' + selectedStatus);
            return;
        }

        if (!confirm(`Change invoice status to "${selectedStatus}"?`)) return;

        setIsUpdatingStatus(true);
        router.patch(`/admin/invoices/${invoice.id}/status`, {
            status: selectedStatus
        }, {
            onSuccess: () => {
                setIsUpdatingStatus(false);
                router.reload({ only: ['invoice'] });
            },
            onError: () => {
                setIsUpdatingStatus(false);
                alert('Failed to update status. Please try again.');
            }
        });
    };

    const formatDate = (date: string | null) => {
        if (!date) return '—';
        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount: string | number | null) => {
        if (!amount) return '$0.00';
        return `$${Number(amount).toFixed(2)}`;
    };

    const formatAddress = (address: Address | null) => {
        if (!address) return '—';
        const parts = [address.address, address.city, address.state, address.zip_code].filter(Boolean);
        return parts.join(', ') || '—';
    };

    const booking = invoice.booking;
    const statusOptions = ['Draft', 'Sent', 'Pending', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'];

    return (
        <>
            <Head title={`Invoice #${invoice.invoice_no}`} />
            <div className="flex flex-col gap-5 p-6">

                {/* Success Message */}
                {showSuccess && (
                    <div className="rounded-lg bg-green-900/50 border border-green-700 p-4 text-green-400 flex items-center gap-3">
                        <CheckCircle className="h-5 w-5" />
                        <span>Invoice sent successfully to {invoice.customer?.name}!</span>
                        <button onClick={() => setShowSuccess(false)} className="ml-auto text-green-400 hover:text-green-300">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / Invoices / <span className="font-medium text-foreground">{invoice.invoice_no}</span>
                        </p>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                                {invoice.invoice_no}
                                <button onClick={() => handleCopy(invoice.invoice_no)}
                                    className="group inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors">
                                    {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />}
                                </button>
                            </h1>
                            <StatusBadge status={invoice.status} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Customer: {invoice.customer?.name || '—'} • Total: {formatCurrency(invoice.total_amount)} • {formatDate(invoice.invoice_date)}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleRefresh} disabled={isRefreshing}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50">
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} /> Refresh
                        </button>
                        <button onClick={handlePrint}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors">
                            <Printer className="h-4 w-4" /> Print
                        </button>
                        <button onClick={handleDownloadPDF}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors">
                            <Download className="h-4 w-4" /> PDF
                        </button>
                        <button onClick={handleSendEmail} disabled={isSending || !invoice.customer?.email}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                            style={{ background: '#00AEEF' }}>
                            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                            {isSending ? 'Sending...' : 'Send Email'}
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Total Amount</span>
                            <DollarSign className="h-4 w-4 text-green-400" />
                        </div>
                        <p className="text-2xl font-extrabold text-green-400">{formatCurrency(invoice.total_amount)}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Payment Method</span>
                            <CreditCard className="h-4 w-4 text-purple-400" />
                        </div>
                        <p className="text-lg font-semibold text-foreground">{invoice.payment_method || '—'}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Invoice Date</span>
                            <Calendar className="h-4 w-4 text-blue-400" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">{formatDate(invoice.invoice_date)}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Due Date</span>
                            <Clock className="h-4 w-4 text-yellow-400" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">{formatDate(invoice.due_date)}</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                    {/* Left Column - Customer & Booking Info */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* Customer Information */}
                        <SectionCard title="Customer Information" icon={User}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InfoCard icon={User} label="Customer Name" value={invoice.customer?.name} iconColor="#8B5CF6" />
                                <InfoCard icon={Mail} label="Email" value={invoice.customer?.email} iconColor="#3B82F6" />
                                <InfoCard icon={Phone} label="Phone" value={invoice.customer?.phone} iconColor="#10B981" />
                                <InfoCard icon={Calendar} label="Invoice Date" value={formatDate(invoice.invoice_date)} iconColor="#F59E0B" />
                            </div>
                        </SectionCard>

                        {/* Booking Details */}
                        {booking && (
                            <SectionCard title="Booking Details" icon={FileText}>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <InfoCard icon={Hash} label="Booking Reference" value={booking.reference} iconColor="#00AEEF" />
                                    <InfoCard icon={Building2} label="Truck Type" value={booking.truck_type} iconColor="#8B5CF6" />
                                    <InfoCard icon={CreditCard} label="Payment Mode" value={booking.payment_mode} iconColor="#10B981" />
                                </div>
                            </SectionCard>
                        )}

                        {/* Vehicles */}
                        {booking?.vehicles && booking.vehicles.length > 0 && (
                            <SectionCard title={`Vehicles (${booking.vehicles.length})`} icon={Car}>
                                <div className="space-y-3">
                                    {booking.vehicles.map((vehicle, index) => (
                                        <div key={index} className="border border-border rounded-lg p-4 bg-card/30">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Make & Model</p>
                                                    <p className="text-foreground font-medium">{vehicle.brand} {vehicle.model}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Year</p>
                                                    <p className="text-foreground">{vehicle.make_year}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">VIN</p>
                                                    <p className="text-foreground text-sm font-mono">{vehicle.vin || '—'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Condition</p>
                                                    <p className="text-foreground">{vehicle.running_condition}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </SectionCard>
                        )}
                    </div>

                    {/* Right Column - Location, Financial & Status */}
                    <div className="space-y-5">

                        {/* Pickup & Delivery */}
                        {booking && (
                            <>
                                <SectionCard title="Pickup Location" icon={MapPinned}>
                                    {booking.pickup_address ? (
                                        <div className="space-y-2">
                                            <InfoCard icon={User} label="Contact" value={booking.pickup_address.contact_name} iconColor="#10B981" />
                                            <InfoCard icon={Phone} label="Phone" value={booking.pickup_address.phone_primary} iconColor="#10B981" />
                                            <InfoCard icon={MapPin} label="Address" value={formatAddress(booking.pickup_address)} iconColor="#10B981" />
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">No pickup location specified</p>
                                    )}
                                </SectionCard>

                                <SectionCard title="Delivery Location" icon={Navigation2}>
                                    {booking.delivery_address ? (
                                        <div className="space-y-2">
                                            <InfoCard icon={User} label="Contact" value={booking.delivery_address.contact_name} iconColor="#EF4444" />
                                            <InfoCard icon={Phone} label="Phone" value={booking.delivery_address.phone_primary} iconColor="#EF4444" />
                                            <InfoCard icon={MapPin} label="Address" value={formatAddress(booking.delivery_address)} iconColor="#EF4444" />
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">No delivery location specified</p>
                                    )}
                                </SectionCard>
                            </>
                        )}

                        {/* Financial Summary */}
                        <SectionCard title="Financial Summary" icon={Wallet}>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between py-2 border-b border-border">
                                    <span className="text-sm text-muted-foreground">Subtotal</span>
                                    <span className="text-sm font-semibold text-foreground">{formatCurrency(invoice.amount)}</span>
                                </div>
                                <div className="flex items-center justify-between py-2 border-b border-border">
                                    <span className="text-sm text-muted-foreground">Tax</span>
                                    <span className="text-sm font-semibold text-foreground">{formatCurrency(invoice.tax)}</span>
                                </div>
                                <div className="flex items-center justify-between py-2 border-b border-border">
                                    <span className="text-sm text-muted-foreground">Discount</span>
                                    <span className="text-sm font-semibold text-red-400">-{formatCurrency(invoice.discount)}</span>
                                </div>
                                <div className="flex items-center justify-between py-2 pt-3 border-t-2 border-border">
                                    <span className="text-base font-bold text-foreground">Total Amount</span>
                                    <span className="text-xl font-bold text-green-400">{formatCurrency(invoice.total_amount)}</span>
                                </div>
                            </div>
                        </SectionCard>

                        {/* Status */}
                        <SectionCard title="Status" icon={CheckCircle}>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                    >
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleUpdateStatus}
                                        disabled={isUpdatingStatus || selectedStatus === invoice.status}
                                        className="px-4 py-2 rounded-lg bg-[#00AEEF] text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {isUpdatingStatus ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Check className="h-4 w-4" />
                                        )}
                                        Update
                                    </button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">Current Status:</span>
                                    <StatusBadge status={invoice.status} />
                                </div>
                            </div>
                        </SectionCard>

                        {/* Notes */}
                        {invoice.notes && (
                            <SectionCard title="Notes" icon={FileText}>
                                <div className="rounded-lg bg-muted/30 p-4 border border-border">
                                    <p className="text-sm text-foreground">{invoice.notes}</p>
                                </div>
                            </SectionCard>
                        )}

                        {/* Metadata */}
                        <SectionCard title="Metadata" icon={Info}>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between py-1 border-b border-border">
                                    <span className="text-muted-foreground">Created By</span>
                                    <span className="text-foreground">{invoice.createdBy?.name || '—'}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-border">
                                    <span className="text-muted-foreground">Created At</span>
                                    <span className="text-foreground">{formatDate(invoice.created_at)}</span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-muted-foreground">Last Updated</span>
                                    <span className="text-foreground">{formatDate(invoice.updated_at)}</span>
                                </div>
                            </div>
                        </SectionCard>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                    <Link href="/admin/invoices"
                        className="rounded-xl border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors">
                        <ArrowLeft className="h-4 w-4 inline mr-2" />
                        Back to Invoices
                    </Link>
                    <Link href={`/admin/invoices/${invoice.id}/edit`}
                        className="rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}>
                        <Edit className="h-4 w-4 inline mr-2" />
                        Edit Invoice
                    </Link>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    .shadow-sm, .shadow-md, .shadow-lg { box-shadow: none !important; }
                    .bg-card { background: white !important; }
                    .border-border { border-color: #e5e7eb !important; }
                    .text-foreground { color: #111827 !important; }
                    .text-muted-foreground { color: #6b7280 !important; }
                    .bg-muted/30 { background: #f3f4f6 !important; }
                }
            `}</style>
        </>
    );
}