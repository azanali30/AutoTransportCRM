// resources/js/Pages/admin/carriers/show.tsx
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    Edit,
    Printer,
    Phone,
    Mail,
    MapPin,
    Calendar,
    User,
    Building2,
    Truck,
    Star,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    FileText,
    Hash,
    Copy,
    Check,
    Globe,
    Shield,
    Clock,
    Map,
    Package,
    Briefcase,
    Users,
    UserCheck,
    UserX,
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
    auth?: {
        user: any;
        role: string;
        isAdmin: boolean;
        isDispatcher: boolean;
    };
};

const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'active': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Active' },
    'inactive': { bg: '#fef3c7', color: '#d97706', icon: AlertCircle, label: 'Inactive' },
    'suspended': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Suspended' },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['inactive'];
    const Icon = style.icon;

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}>
            <Icon className="h-3 w-3" />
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
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[type] || 'bg-gray-100 text-gray-700'}`}>
            {labels[type] || type.replace('_', ' ').toUpperCase()}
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
        <div className={`flex items-start gap-3 rounded-xl border border-gray-800 bg-black p-4 transition-all hover:shadow-lg hover:border-gray-700 ${className}`}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${iconColor}15`, color: iconColor }}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
                <p className="text-sm font-semibold text-gray-200">{value || '—'}</p>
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
        <div className="rounded-2xl border border-gray-800 bg-black shadow-sm overflow-hidden transition-all hover:shadow-lg hover:border-gray-700">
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

export default function ShowCarrier({ carrier, auth }: Props) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['carrier'],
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

    const canEdit = auth?.isAdmin || auth?.isDispatcher;

    // Check if insurance is expired
    const isInsuranceExpired = carrier.insurance_expiry && new Date(carrier.insurance_expiry) < new Date();

    return (
        <>
            <Head title={`Carrier - ${carrier.company_name}`} />
            <div className="min-h-screen bg-black p-6">
                <div className="max-w-7xl mx-auto space-y-6">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black rounded-2xl border border-gray-800 p-6 shadow-lg">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                <Link href="/admin/carriers" className="hover:text-gray-300 transition-colors">
                                    Carriers
                                </Link>
                                <span>/</span>
                                <span className="font-medium text-gray-300">{carrier.company_name}</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                                    {carrier.company_name}
                                    <button
                                        onClick={() => handleCopy(carrier.company_name)}
                                        className="group inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-700 hover:bg-gray-800 transition-colors"
                                        title="Copy name"
                                    >
                                        {isCopied ? (
                                            <Check className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <Copy className="h-4 w-4 text-gray-500 group-hover:text-gray-300" />
                                        )}
                                    </button>
                                </h1>
                                <StatusBadge status={carrier.status} />
                                <div className="flex items-center gap-1 text-sm">
                                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                    <span className="text-white font-semibold">{carrier.rating || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                                <span className="flex items-center gap-1">
                                    <Hash className="h-3.5 w-3.5" />
                                    MC: {carrier.mc_number}
                                </span>
                                {carrier.dot_number && (
                                    <span className="flex items-center gap-1">
                                        <Hash className="h-3.5 w-3.5" />
                                        DOT: {carrier.dot_number}
                                    </span>
                                )}
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {carrier.city}, {carrier.state}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <button
                                onClick={handleRefresh}
                                disabled={isRefreshing}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all disabled:opacity-50"
                            >
                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all"
                            >
                                <Printer className="h-4 w-4" />
                                Print
                            </button>
                            {canEdit && (
                                <Link
                                    href={`/admin/carriers/${carrier.id}/edit`}
                                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50 transition-all hover:scale-[1.02]"
                                    style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                                >
                                    <Edit className="h-4 w-4" />
                                    Edit Carrier
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg hover:shadow-xl hover:border-gray-700 transition-all">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</span>
                                <Truck className="h-4 w-4 text-[#00AEEF]" />
                            </div>
                            <p className="mt-2 text-2xl font-bold text-white">{carrier.available_capacity}</p>
                            <p className="text-xs text-gray-500">Available units</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg hover:shadow-xl hover:border-gray-700 transition-all">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Trailer Types</span>
                                <Package className="h-4 w-4 text-purple-400" />
                            </div>
                            <p className="mt-2 text-lg font-semibold text-white">{carrier.trailer_types?.length || 0}</p>
                            <p className="text-xs text-gray-500">Types available</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg hover:shadow-xl hover:border-gray-700 transition-all">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Operating States</span>
                                <Map className="h-4 w-4 text-green-400" />
                            </div>
                            <p className="mt-2 text-lg font-semibold text-white">{carrier.operating_states?.length || 0}</p>
                            <p className="text-xs text-gray-500">States covered</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg hover:shadow-xl hover:border-gray-700 transition-all">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Insurance</span>
                                <Shield className="h-4 w-4 text-yellow-400" />
                            </div>
                            <p className="mt-2 text-sm font-semibold text-white">{formatDate(carrier.insurance_expiry)}</p>
                            <p className={`text-xs ${isInsuranceExpired ? 'text-red-400' : 'text-gray-500'}`}>
                                {isInsuranceExpired ? '⚠️ Expired' : 'Valid'}
                            </p>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left Column - Company Info */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Company Information */}
                            <SectionCard title="Company Information" icon={Building2}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <InfoCard icon={Building2} label="Company Name" value={carrier.company_name} iconColor="#8B5CF6" />
                                    <InfoCard icon={User} label="Contact Person" value={carrier.contact_person} iconColor="#3B82F6" />
                                    <InfoCard icon={Phone} label="Phone" value={carrier.phone} iconColor="#10B981" />
                                    <InfoCard icon={Mail} label="Email" value={carrier.email} iconColor="#F59E0B" />
                                    <InfoCard icon={Hash} label="MC Number" value={carrier.mc_number} iconColor="#EF4444" />
                                    <InfoCard icon={Hash} label="DOT Number" value={carrier.dot_number} iconColor="#EF4444" />
                                    <InfoCard icon={MapPin} label="Address" value={`${carrier.address || ''} ${carrier.city}, ${carrier.state} ${carrier.zip || ''}`.trim() || '—'} iconColor="#10B981" />
                                    <InfoCard icon={Globe} label="Country" value={carrier.country || 'USA'} iconColor="#3B82F6" />
                                </div>
                            </SectionCard>

                            {/* Trailer Types & Operating States */}
                            <SectionCard title="Service Details" icon={Truck}>
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-400 mb-3">Trailer Types</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {carrier.trailer_types?.length > 0 ? (
                                                carrier.trailer_types.map(type => (
                                                    <TrailerTypeBadge key={type} type={type} />
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No trailer types specified</span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-400 mb-3">Operating States</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {carrier.operating_states?.length > 0 ? (
                                                carrier.operating_states.map(state => (
                                                    <span key={state} className="inline-flex items-center rounded-full bg-gray-800 px-2.5 py-0.5 text-xs font-medium text-gray-300">
                                                        {state}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500">No operating states specified</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>
                        </div>

                        {/* Right Column - Additional Info */}
                        <div className="space-y-6">

                            {/* Status & Location */}
                            <SectionCard title="Status & Location" icon={Map}>
                                <div className="space-y-4">
                                    <InfoCard icon={CheckCircle} label="Status" value={<StatusBadge status={carrier.status} />} iconColor="#10B981" />
                                    <InfoCard icon={MapPin} label="Current Location" value={carrier.current_location} iconColor="#3B82F6" />
                                    <InfoCard icon={Truck} label="Current Route" value={carrier.current_route} iconColor="#F59E0B" />
                                    <InfoCard icon={Package} label="Available Capacity" value={`${carrier.available_capacity} units`} iconColor="#8B5CF6" />
                                    <InfoCard icon={Star} label="Rating" value={`${carrier.rating || 0} / 5.0`} iconColor="#F59E0B" />
                                </div>
                            </SectionCard>

                            {/* Insurance & Dates */}
                            <SectionCard title="Insurance & Dates" icon={Calendar}>
                                <div className="space-y-4">
                                    <InfoCard icon={Shield} label="Insurance Expiry" value={formatDate(carrier.insurance_expiry)} iconColor="#EF4444" />
                                    <InfoCard icon={Calendar} label="Created At" value={formatDate(carrier.created_at)} iconColor="#3B82F6" />
                                    <InfoCard icon={Clock} label="Last Updated" value={formatDate(carrier.updated_at)} iconColor="#F59E0B" />
                                    <InfoCard icon={User} label="Created By" value={carrier.created_by?.name || '—'} iconColor="#8B5CF6" />
                                </div>
                            </SectionCard>

                            {/* Notes */}
                            {carrier.internal_notes && (
                                <SectionCard title="Internal Notes" icon={FileText}>
                                    <div className="rounded-lg bg-gray-900/30 p-4 border border-gray-800">
                                        <p className="text-sm text-gray-300 whitespace-pre-wrap">{carrier.internal_notes}</p>
                                    </div>
                                </SectionCard>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-800">
                        <Link
                            href="/admin/carriers"
                            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-900 transition-all text-sm font-medium text-gray-300"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Carriers
                        </Link>
                        {canEdit && (
                            <Link
                                href={`/admin/carriers/${carrier.id}/edit`}
                                className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:scale-[1.02] shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50"
                                style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                            >
                                <Edit className="h-4 w-4" />
                                Edit Carrier
                            </Link>
                        )}
                    </div>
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
                    .hover\\:shadow-md:hover {
                        box-shadow: none !important;
                    }
                    .bg-black {
                        background: white !important;
                    }
                    .border-gray-800 {
                        border-color: #e5e7eb !important;
                    }
                    .text-white {
                        color: #111827 !important;
                    }
                    .text-gray-400, .text-gray-500 {
                        color: #6b7280 !important;
                    }
                    .text-gray-200 {
                        color: #1f2937 !important;
                    }
                    .bg-gray-900\\/30 {
                        background: #f3f4f6 !important;
                    }
                    .hover\\:border-gray-700:hover {
                        border-color: #e5e7eb !important;
                    }
                }
            `}</style>
        </>
    );
}