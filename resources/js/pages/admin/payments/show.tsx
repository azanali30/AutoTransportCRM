// resources/js/Pages/admin/payments/show.tsx
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    Printer,
    Phone,
    Mail,
    MapPin,
    Calendar,
    User,
    Building2,
    DollarSign,
    CreditCard,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    FileText,
    Hash,
    Copy,
    Check,
    Clock,
    Banknote,
    Wallet,
    Truck,
    X,
    Loader2,
    Info,
    Receipt,
    Edit,
} from 'lucide-react';

type Payment = {
    id: number;
    payment_ref: string;
    order_id: number;
    customer_id: number;
    amount: string;
    payment_type: string;
    payment_method: string;
    transaction_id: string | null;
    payment_date: string | null;
    notes: string | null;
    received_by: number;
    status: string;
    created_at: string;
    updated_at: string;
    order?: {
        id: number;
        reference: string;
        customer?: {
            id: number;
            name: string;
            phone: string;
            email: string;
        };
    };
    customer?: {
        id: number;
        name: string;
        phone: string;
        email: string;
    };
    receivedBy?: {
        id: number;
        name: string;
    };
};

type Props = {
    payment: Payment;
    auth?: {
        user: any;
        role: string;
        isAdmin: boolean;
        isDispatcher: boolean;
    };
};

// ✅ Status Styles matching CRM theme
const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'Pending': { bg: '#3b2a1e', color: '#fbbf24', icon: Clock, label: 'Pending' },
    'Completed': { bg: '#1a3a2a', color: '#34d399', icon: CheckCircle, label: 'Completed' },
    'Failed': { bg: '#3a1a1a', color: '#f87171', icon: AlertCircle, label: 'Failed' },
    'Refunded': { bg: '#3b2a1e', color: '#fbbf24', icon: AlertCircle, label: 'Refunded' },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['Pending'];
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

export default function AdminPaymentShow({ payment, auth }: Props) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(payment.status);

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['payment'],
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

    const handleUpdateStatus = () => {
        if (selectedStatus === payment.status) {
            alert('Status is already set to ' + selectedStatus);
            return;
        }

        if (!confirm(`Change payment status to "${selectedStatus}"?`)) return;

        setIsUpdatingStatus(true);
        router.patch(`/admin/payments/${payment.id}/status`, {
            status: selectedStatus
        }, {
            onSuccess: () => {
                setIsUpdatingStatus(false);
                router.reload({ only: ['payment'] });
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

    const statusOptions = ['Pending', 'Completed', 'Failed', 'Refunded'];

    return (
        <>
            <Head title={`Payment - ${payment.payment_ref}`} />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Admin / Payments / <span className="font-medium text-foreground">{payment.payment_ref}</span>
                        </p>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                                {payment.payment_ref}
                                <button
                                    onClick={() => handleCopy(payment.payment_ref)}
                                    className="group inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                                    title="Copy reference"
                                >
                                    {isCopied ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                                    )}
                                </button>
                            </h1>
                            <StatusBadge status={payment.status} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Customer: {payment.customer?.name || '—'} • Amount: {formatCurrency(payment.amount)} • {formatDate(payment.payment_date)}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <Printer className="h-4 w-4" />
                            Print
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Amount</span>
                            <DollarSign className="h-4 w-4 text-green-400" />
                        </div>
                        <p className="text-2xl font-extrabold text-green-400">{formatCurrency(payment.amount)}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Type</span>
                            <Wallet className="h-4 w-4 text-blue-400" />
                        </div>
                        <p className="text-lg font-semibold text-foreground">{payment.payment_type}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Method</span>
                            <CreditCard className="h-4 w-4 text-purple-400" />
                        </div>
                        <p className="text-lg font-semibold text-foreground">{payment.payment_method}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">Date</span>
                            <Calendar className="h-4 w-4 text-yellow-400" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">{formatDate(payment.payment_date)}</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                    {/* Left Column - Payment Details */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* Payment Details */}
                        <SectionCard title="Payment Details" icon={CreditCard}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InfoCard icon={Hash} label="Payment Reference" value={payment.payment_ref} iconColor="#00AEEF" />
                                <InfoCard icon={Receipt} label="Payment Type" value={payment.payment_type} iconColor="#3B82F6" />
                                <InfoCard icon={Banknote} label="Payment Method" value={payment.payment_method} iconColor="#F59E0B" />
                                <InfoCard icon={DollarSign} label="Amount" value={formatCurrency(payment.amount)} iconColor="#10B981" />
                                <InfoCard icon={Hash} label="Transaction ID" value={payment.transaction_id || '—'} iconColor="#8B5CF6" />
                                <InfoCard icon={Calendar} label="Payment Date" value={formatDate(payment.payment_date)} iconColor="#F59E0B" />
                            </div>
                        </SectionCard>

                        {/* Order & Customer Info */}
                        <SectionCard title="Order Information" icon={Truck}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InfoCard icon={Hash} label="Order Reference" value={payment.order?.reference || '—'} iconColor="#00AEEF" />
                                <InfoCard icon={User} label="Order Customer" value={payment.order?.customer?.name || '—'} iconColor="#3B82F6" />
                                {payment.order?.customer?.phone && (
                                    <InfoCard icon={Phone} label="Customer Phone" value={payment.order?.customer?.phone} iconColor="#10B981" />
                                )}
                                {payment.order?.customer?.email && (
                                    <InfoCard icon={Mail} label="Customer Email" value={payment.order?.customer?.email} iconColor="#F59E0B" />
                                )}
                            </div>
                        </SectionCard>
                    </div>

                    {/* Right Column - Status & Metadata */}
                    <div className="space-y-5">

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
                                        disabled={isUpdatingStatus || selectedStatus === payment.status}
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
                                    <StatusBadge status={payment.status} />
                                </div>
                            </div>
                        </SectionCard>

                        {/* Received By */}
                        <SectionCard title="Received Information" icon={User}>
                            <div className="space-y-4">
                                <InfoCard icon={User} label="Received By" value={payment.receivedBy?.name || '—'} iconColor="#8B5CF6" />
                                <InfoCard icon={Calendar} label="Received At" value={formatDate(payment.created_at)} iconColor="#F59E0B" />
                                <InfoCard icon={Clock} label="Last Updated" value={formatDate(payment.updated_at)} iconColor="#3B82F6" />
                            </div>
                        </SectionCard>

                        {/* Notes */}
                        {payment.notes && (
                            <SectionCard title="Notes" icon={FileText}>
                                <div className="rounded-lg bg-muted/30 p-4 border border-border">
                                    <p className="text-sm text-foreground whitespace-pre-wrap">{payment.notes}</p>
                                </div>
                            </SectionCard>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                    <Link
                        href="/admin/payments"
                        className="rounded-xl border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 inline mr-2" />
                        Back to Payments
                    </Link>
                    <Link
                        href={`/admin/payments/${payment.id}/edit`}
                        className="rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Edit className="h-4 w-4 inline mr-2" />
                        Edit Payment
                    </Link>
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
                    .shadow-sm, .shadow-md, .shadow-lg {
                        box-shadow: none !important;
                    }
                    .bg-card {
                        background: white !important;
                    }
                    .border-border {
                        border-color: #e5e7eb !important;
                    }
                    .text-foreground {
                        color: #111827 !important;
                    }
                    .text-muted-foreground {
                        color: #6b7280 !important;
                    }
                    .bg-muted/30 {
                        background: #f3f4f6 !important;
                    }
                }
            `}</style>
        </>
    );
}