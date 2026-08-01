import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronLeft,
    User,
    MapPin,
    Car,
    Building2,
    Phone,
    Mail,
    Calendar,
    DollarSign,
    UserCircle,
    FileText,
    CheckCircle,
    Clock,
    AlertCircle,
    Edit,
    Save,
    X,
    Loader2,
    MessageSquare,
    Quote,
    ArrowLeft,
    Printer,
    Download,
    Copy,
    ExternalLink,
    Shield,
    Check,
    AlertTriangle,
    Info,
} from 'lucide-react';
import { useState } from 'react';

type Lead = {
    id: number;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    pickup_city: string;
    pickup_state: string;
    delivery_city: string;
    delivery_state: string;
    category: string;
    year: string;
    make: string;
    model: string;
    vin: string;
    status: string;
    lowest_offer: number;
    notes: string | null;
    created_at: string;
    updated_at: string;
    sales_agent_id: number | null;
    sales_agent?: { id: number; name: string; email: string };
    uship_agent?: { id: number; name: string };
    length?: string;
    width?: string;
    height?: string;
    ground_clearance?: string;
    wheel_base?: string;
    curb_weight?: string;
    vehicle_runs?: boolean;
    modified?: boolean;
    sidecar?: boolean;
    trike?: boolean;
    on_trailer?: boolean;
    stock?: string;
    dealership_name?: string;
    dealership_address?: string;
    dealership_phone?: string;
    service_type?: string;
    pickup_from?: string;
    pickup_to?: string;
    uship_listing_id?: string;
};

type Props = {
    lead: Lead;
};

const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'New': { bg: '#eff6ff', color: '#3b82f6', icon: FileText, label: 'New' },
    'Assigned': { bg: '#fef3c7', color: '#d97706', icon: User, label: 'Assigned' },
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Clock, label: 'In Progress' },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Completed' },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Cancelled' },
};

function StatusBadge({ status, size = 'md' }: { status: string; size?: 'sm' | 'md' | 'lg' }) {
    const style = statusStyles[status] || statusStyles['New'];
    const Icon = style.icon;
    const sizes = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-sm',
        lg: 'px-4 py-1.5 text-base',
    };
    
    return (
        <span 
            className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ${sizes[size]}`}
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className={`${size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5'}`} />
            {style.label}
        </span>
    );
}

function InfoRow({ label, value, icon: Icon, highlight = false }: { label: string; value: any; icon?: any; highlight?: boolean }) {
    return (
        <div className={`flex items-start gap-3 py-3 ${!highlight ? 'border-b border-border/60' : ''} last:border-0 hover:bg-muted/30 px-3 -mx-3 rounded-lg transition-colors`}>
            {Icon && <Icon className={`h-4 w-4 ${highlight ? 'text-[#00AEEF]' : 'text-muted-foreground'} mt-0.5`} />}
            <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
                <p className={`text-sm font-medium ${highlight ? 'text-[#00AEEF]' : 'text-foreground'}`}>{value || 'N/A'}</p>
            </div>
        </div>
    );
}

function SectionCard({ title, icon: Icon, children, className = '' }: { title: string; icon?: any; children: React.ReactNode; className?: string }) {
    return (
        <div className={`rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden ${className}`}>
            <div className="border-b border-border/60 px-5 py-3.5 bg-gradient-to-r from-muted/20 to-transparent flex items-center gap-2.5">
                {Icon && <Icon className="h-4 w-4 text-[#00AEEF]" />}
                <h2 className="text-sm font-semibold text-foreground tracking-wide">{title}</h2>
                <div className="flex-1" />
                <span className="text-[10px] text-muted-foreground/60 font-medium">INFO</span>
            </div>
            <div className="px-5 py-4">
                {children}
            </div>
        </div>
    );
}

function QuickActionButton({ onClick, icon: Icon, label, color = 'default' }: { 
    onClick: () => void; 
    icon: any; 
    label: string; 
    color?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}) {
    const colors = {
        default: 'border-border hover:bg-muted text-foreground',
        primary: 'border-[#00AEEF]/20 bg-[#00AEEF]/5 text-[#00AEEF] hover:bg-[#00AEEF]/10',
        success: 'border-green-200 bg-green-50 text-green-600 hover:bg-green-100',
        warning: 'border-yellow-200 bg-yellow-50 text-yellow-600 hover:bg-yellow-100',
        danger: 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100',
    };

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium border transition-all duration-200 hover:scale-[1.02] ${colors[color]}`}
        >
            <Icon className="h-4 w-4" />
            {label}
        </button>
    );
}

export default function AssignedLeadDetail({ lead }: Props) {
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [notes, setNotes] = useState(lead.notes || '');
    const [updating, setUpdating] = useState(false);
    const [status, setStatus] = useState(lead.status);
    const [copied, setCopied] = useState(false);

    const updateStatus = (newStatus: string) => {
        if (newStatus === status) {
return;
}
        
        setUpdating(true);
        router.patch(`/sales/assigned-leads/${lead.id}/status`, { status: newStatus }, {
            onSuccess: () => {
                setStatus(newStatus);
                setUpdating(false);
                showToast('Status updated successfully!', 'success');
            },
            onError: () => {
                setUpdating(false);
                showToast('Failed to update status', 'error');
            }
        });
    };

    const updateNotes = () => {
        setUpdating(true);
        router.post(`/sales/assigned-leads/${lead.id}/notes`, { notes }, {
            onSuccess: () => {
                setIsEditingNotes(false);
                setUpdating(false);
                showToast('Notes updated successfully!', 'success');
            },
            onError: () => {
                setUpdating(false);
                showToast('Failed to update notes', 'error');
            }
        });
    };

    const convertToQuote = () => {
        if (confirm('Convert this lead to a quote?')) {
            router.post(`/sales/assigned-leads/${lead.id}/convert-to-quote`, {}, {
                onSuccess: () => {
                    showToast('Lead converted to quote successfully!', 'success');
                },
                onError: () => {
                    showToast('Failed to convert lead to quote', 'error');
                }
            });
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        showToast('Copied to clipboard!', 'success');
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 px-6 py-3.5 rounded-xl shadow-lg text-white text-sm font-medium flex items-center gap-2 ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } transition-all duration-300 transform translate-x-full`;
        toast.innerHTML = `
            ${type === 'success' ? '✅' : '❌'} ${message}
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.remove('translate-x-full');
        }, 100);
        
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <>
            <Head title={`Lead #${lead.id} - Details`} />
            <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto bg-gradient-to-b from-background to-muted/10 min-h-screen">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4 bg-card/50 backdrop-blur-sm rounded-2xl border border-border/60 p-5 shadow-sm">
                    <div className="flex items-center gap-4">
                        <Link 
                            href="/sales/assigned-leads" 
                            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Lead #{lead.id}
                                </h1>
                                <StatusBadge status={status} size="lg" />
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                                <User className="h-3.5 w-3.5" />
                                {lead.customer_name}
                                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                                <Car className="h-3.5 w-3.5" />
                                {lead.year} {lead.make} {lead.model}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border border-border hover:bg-muted transition-all hover:scale-[1.02]"
                        >
                            <Printer className="h-4 w-4" /> Print
                        </button>
                        <button
                            onClick={convertToQuote}
                            className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#00AEEF]/25 hover:shadow-[#00AEEF]/40 transition-all hover:scale-[1.02]"
                            style={{ background: 'linear-gradient(135deg, #00AEEF, #0098d4)' }}
                        >
                            <Quote className="h-4 w-4" /> Convert to Quote
                        </button>
                    </div>
                </div>

                {/* Status and Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-4 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
                        <div className="flex items-center gap-3 mt-1.5">
                            <StatusBadge status={status} size="sm" />
                            <select
                                value={status}
                                onChange={(e) => updateStatus(e.target.value)}
                                disabled={updating}
                                className="rounded-lg border border-border bg-background px-2.5 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 transition-all"
                            >
                                {['New', 'Assigned', 'In Progress', 'Completed', 'Cancelled'].map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                            {updating && <Loader2 className="h-4 w-4 animate-spin text-[#00AEEF]" />}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-4 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Assigned To</p>
                        <div className="flex items-center gap-2 mt-1.5">
                            <UserCircle className="h-4 w-4 text-[#00AEEF]" />
                            <span className="font-medium">{lead.sales_agent?.name || 'Unassigned'}</span>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-4 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Created</p>
                        <p className="font-medium mt-1.5 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {new Date(lead.created_at).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                            })}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-4 shadow-sm hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Updated</p>
                        <p className="font-medium mt-1.5 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {new Date(lead.updated_at).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                            })}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Customer Information */}
                        <SectionCard title="Customer Information" icon={User}>
                            <div className="space-y-0">
                                <InfoRow label="Full Name" value={lead.customer_name} icon={User} />
                                <InfoRow label="Phone" value={lead.customer_phone} icon={Phone} />
                                <InfoRow label="Email" value={lead.customer_email || 'N/A'} icon={Mail} />
                            </div>
                        </SectionCard>

                        {/* Vehicle Information */}
                        <SectionCard title="Vehicle Information" icon={Car}>
                            <div className="space-y-0">
                                <InfoRow label="Category" value={lead.category} icon={Car} />
                                <InfoRow label="Year / Make / Model" value={`${lead.year} ${lead.make} ${lead.model}`} highlight />
                                <InfoRow label="VIN" value={
                                    <span className="flex items-center gap-2">
                                        {lead.vin || 'N/A'}
                                        {lead.vin && (
                                            <button 
                                                onClick={() => copyToClipboard(lead.vin!)}
                                                className="p-1 hover:bg-muted rounded transition-colors"
                                                title="Copy VIN"
                                            >
                                                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                                            </button>
                                        )}
                                    </span>
                                } />
                                <InfoRow label="Stock Number" value={lead.stock || 'N/A'} />
                                {(lead.length || lead.width || lead.height) && (
                                    <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-border/60">
                                        {lead.length && <InfoRow label="Length" value={`${lead.length} ft`} />}
                                        {lead.width && <InfoRow label="Width" value={`${lead.width} ft`} />}
                                        {lead.height && <InfoRow label="Height" value={`${lead.height} ft`} />}
                                    </div>
                                )}
                                {(lead.ground_clearance || lead.wheel_base || lead.curb_weight) && (
                                    <div className="grid grid-cols-3 gap-2">
                                        {lead.ground_clearance && <InfoRow label="Ground Clearance" value={`${lead.ground_clearance} in`} />}
                                        {lead.wheel_base && <InfoRow label="Wheel Base" value={`${lead.wheel_base} in`} />}
                                        {lead.curb_weight && <InfoRow label="Curb Weight" value={`${lead.curb_weight} lbs`} />}
                                    </div>
                                )}
                                <div className="flex flex-wrap gap-2 pt-3">
                                    {lead.vehicle_runs && <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full"><Check className="h-3 w-3" /> Runs</span>}
                                    {lead.modified && <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full"><AlertTriangle className="h-3 w-3" /> Modified</span>}
                                    {lead.sidecar && <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">Sidecar</span>}
                                    {lead.trike && <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full">Trike</span>}
                                    {lead.on_trailer && <span className="inline-flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full"><Info className="h-3 w-3" /> On Trailer</span>}
                                </div>
                            </div>
                        </SectionCard>

                        {/* Pickup & Delivery */}
                        <SectionCard title="Route Information" icon={MapPin}>
                            <div className="space-y-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-muted/30 rounded-xl p-4 border border-border/40">
                                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                                            <MapPin className="h-3.5 w-3.5 text-green-500" />
                                            Pickup
                                        </div>
                                        <p className="font-medium">{lead.pickup_city}, {lead.pickup_state}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {lead.pickup_from ? `From: ${new Date(lead.pickup_from).toLocaleDateString()}` : 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-muted/30 rounded-xl p-4 border border-border/40">
                                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                                            <MapPin className="h-3.5 w-3.5 text-blue-500" />
                                            Delivery
                                        </div>
                                        <p className="font-medium">{lead.delivery_city}, {lead.delivery_state}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {lead.pickup_to ? `To: ${new Date(lead.pickup_to).toLocaleDateString()}` : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <InfoRow label="Lowest Offer" value={lead.lowest_offer ? `$${lead.lowest_offer}` : 'N/A'} icon={DollarSign} />
                                    <InfoRow label="Service Type" value={lead.service_type || 'N/A'} />
                                </div>
                            </div>
                        </SectionCard>
                    </div>

                    {/* Right Column - Side Info */}
                    <div className="space-y-6">
                        {/* Dealer Information */}
                        {lead.dealership_name && (
                            <SectionCard title="Dealer Information" icon={Building2}>
                                <div className="space-y-0">
                                    <InfoRow label="Dealer Name" value={lead.dealership_name} />
                                    <InfoRow label="Phone" value={lead.dealership_phone || 'N/A'} />
                                    <InfoRow label="Address" value={lead.dealership_address || 'N/A'} />
                                </div>
                            </SectionCard>
                        )}

                        {/* Assignment Details */}
                        <SectionCard title="Assignment Details" icon={Shield}>
                            <div className="space-y-0">
                                <InfoRow label="Created By" value={lead.uship_agent?.name || 'N/A'} />
                                <InfoRow label="Assigned To" value={lead.sales_agent?.name || 'Unassigned'} />
                                <InfoRow label="UShip Listing ID" value={
                                    <span className="flex items-center gap-2">
                                        {lead.uship_listing_id || 'N/A'}
                                        {lead.uship_listing_id && (
                                            <button 
                                                onClick={() => copyToClipboard(lead.uship_listing_id!)}
                                                className="p-1 hover:bg-muted rounded transition-colors"
                                                title="Copy Listing ID"
                                            >
                                                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                                            </button>
                                        )}
                                    </span>
                                } />
                            </div>
                        </SectionCard>

                        {/* Notes */}
                        <SectionCard title="Notes" icon={MessageSquare}>
                            {isEditingNotes ? (
                                <div className="space-y-3">
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={4}
                                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-none transition-all"
                                        placeholder="Add notes..."
                                    />
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={updateNotes}
                                            disabled={updating}
                                            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white bg-[#00AEEF] hover:opacity-90 transition-all disabled:opacity-70 hover:scale-[1.02]"
                                        >
                                            {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            Save Notes
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsEditingNotes(false);
                                                setNotes(lead.notes || '');
                                            }}
                                            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                                        >
                                            <X className="h-4 w-4" /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    {lead.notes ? (
                                        <div className="bg-muted/20 rounded-xl p-4 border border-border/40">
                                            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{lead.notes}</p>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground italic">No notes added yet.</p>
                                    )}
                                    <button
                                        onClick={() => setIsEditingNotes(true)}
                                        className="mt-3 flex items-center gap-1.5 text-sm text-[#00AEEF] hover:underline transition-colors font-medium"
                                    >
                                        <Edit className="h-3.5 w-3.5" /> {lead.notes ? 'Edit Notes' : 'Add Notes'}
                                    </button>
                                </div>
                            )}
                        </SectionCard>

                        {/* Quick Actions */}
                        <div className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-5 shadow-sm">
                            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                <ExternalLink className="h-4 w-4 text-[#00AEEF]" />
                                Quick Actions
                            </h3>
                            <div className="flex flex-col gap-2">
                                <QuickActionButton
                                    onClick={() => window.location.href = `tel:${lead.customer_phone}`}
                                    icon={Phone}
                                    label="Call Customer"
                                    color="primary"
                                />
                                {lead.customer_email && (
                                    <QuickActionButton
                                        onClick={() => window.location.href = `mailto:${lead.customer_email}`}
                                        icon={Mail}
                                        label="Send Email"
                                        color="default"
                                    />
                                )}
                                <QuickActionButton
                                    onClick={convertToQuote}
                                    icon={Quote}
                                    label="Convert to Quote"
                                    color="success"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Back Button */}
                <div className="pt-4 border-t border-border/60">
                    <Link
                        href="/sales/assigned-leads"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                    >
                        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                        Back to Assigned Leads
                    </Link>
                </div>
            </div>
        </>
    );
}