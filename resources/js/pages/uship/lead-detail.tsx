import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, Edit, Trash2, User, MapPin, Car, Building2, Phone, Mail, Calendar, DollarSign, Ship, UserCircle, FileText, CheckCircle, Clock, AlertCircle, Image as ImageIcon } from 'lucide-react';

type Props = {
    lead: any;
    salesAgents: { id: number; name: string; email: string }[];
};

const statusStyles: Record<string, { bg: string; color: string; icon: any }> = {
    'New': { bg: '#eff6ff', color: '#3b82f6', icon: FileText },
    'Assigned': { bg: '#fef3c7', color: '#d97706', icon: User },
    'In Progress': { bg: '#dbeafe', color: '#2563eb', icon: Clock },
    'Completed': { bg: '#d1fae5', color: '#059669', icon: CheckCircle },
    'Cancelled': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle },
};

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['New'];
    const Icon = style.icon;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {status}
        </span>
    );
}

function InfoRow({ label, value }: { label: string; value: any }) {
    return (
        <div className="flex justify-between py-2 border-b border-border last:border-0">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="text-sm font-medium text-foreground">{value || 'N/A'}</span>
        </div>
    );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon?: any; children: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="border-b border-border px-5 py-3.5 bg-muted/20 flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            </div>
            <div className="px-5 py-4">
                {children}
            </div>
        </div>
    );
}

export default function LeadDetail({ lead, salesAgents }: Props) {
    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete lead #${lead.id}?`)) {
            router.delete(`/uship/leads/${lead.id}`);
        }
    };

    const handleAssign = (agentId: string) => {
        if (!agentId) {
return;
}

        if (confirm(`Assign this lead to ${salesAgents.find(a => a.id === Number(agentId))?.name}?`)) {
            router.post(`/uship/leads/${lead.id}/assign`, { sales_agent_id: agentId });
        }
    };

    // Safe way to handle images - parse if it's a string
    let images: string[] = [];

    if (lead.images) {
        if (Array.isArray(lead.images)) {
            images = lead.images;
        } else if (typeof lead.images === 'string') {
            try {
                const parsed = JSON.parse(lead.images);
                images = Array.isArray(parsed) ? parsed : [];
            } catch (e) {
                images = [];
            }
        }
    }

    return (
        <>
            <Head title={`Lead #${lead.id} - UShip`} />
            <div className="flex flex-col gap-5 p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/uship/leads" className="text-muted-foreground hover:text-foreground transition-colors">
                            <ChevronLeft className="h-5 w-5" />
                        </Link>
                        <div>
                            <p className="text-xs text-muted-foreground mb-0.5">
                                Home / UShip / <span className="font-medium text-foreground">Lead #{lead.id}</span>
                            </p>
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                                <Ship className="h-6 w-6 text-[#00AEEF]" />
                                Lead #{lead.id}
                            </h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                {lead.customer_name} • {lead.year} {lead.make} {lead.model}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={`/uship/leads/${lead.id}/edit`}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#00AEEF' }}
                        >
                            <Edit className="h-4 w-4" /> Edit
                        </Link>
                        <button
                            onClick={handleDelete}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                            style={{ background: '#dc2626' }}
                        >
                            <Trash2 className="h-4 w-4" /> Delete
                        </button>
                    </div>
                </div>

                {/* Status and Assignment */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground mb-1">Status</p>
                        <StatusBadge status={lead.status} />
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground mb-1">Assigned To</p>
                        <div className="flex items-center gap-2">
                            <UserCircle className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{lead.sales_agent?.name || 'Unassigned'}</span>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground mb-1">Created</p>
                        <p className="font-medium">{new Date(lead.created_at).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Customer Information */}
                    <SectionCard title="Customer Information" icon={User}>
                        <div className="space-y-2">
                            <InfoRow label="Full Name" value={lead.customer_name} />
                            <InfoRow label="Phone" value={lead.customer_phone} />
                            <InfoRow label="Email" value={lead.customer_email || 'N/A'} />
                        </div>
                    </SectionCard>

                    {/* Vehicle Information */}
                    <SectionCard title="Vehicle Information" icon={Car}>
                        <div className="space-y-2">
                            <InfoRow label="Category" value={lead.category} />
                            <InfoRow label="Year" value={lead.year} />
                            <InfoRow label="Make" value={lead.make} />
                            <InfoRow label="Model" value={lead.model} />
                            <InfoRow label="VIN" value={lead.vin || 'N/A'} />
                            <InfoRow label="Stock" value={lead.stock || 'N/A'} />
                            {lead.length && <InfoRow label="Length" value={`${lead.length} ft`} />}
                            {lead.width && <InfoRow label="Width" value={`${lead.width} ft`} />}
                            {lead.height && <InfoRow label="Height" value={`${lead.height} ft`} />}
                            {lead.ground_clearance && <InfoRow label="Ground Clearance" value={`${lead.ground_clearance} in`} />}
                            {lead.wheel_base && <InfoRow label="Wheel Base" value={`${lead.wheel_base} in`} />}
                            {lead.curb_weight && <InfoRow label="Curb Weight" value={`${lead.curb_weight} lbs`} />}
                            <div className="flex gap-4 pt-2">
                                {lead.vehicle_runs && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Runs</span>}
                                {lead.modified && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Modified</span>}
                                {lead.sidecar && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Sidecar</span>}
                                {lead.trike && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Trike</span>}
                                {lead.on_trailer && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">On Trailer</span>}
                            </div>
                        </div>
                    </SectionCard>

                    {/* Images Gallery */}
                    {images.length > 0 && (
                        <SectionCard title="Vehicle Images" icon={ImageIcon}>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {images.map((image: string, index: number) => (
                                    <div
                                        key={index}
                                        className="group relative rounded-lg overflow-hidden border border-border bg-background aspect-square cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]"
                                        onClick={() => window.open(image, '_blank')}
                                    >
                                        <img
                                            src={image}
                                            alt={`Vehicle ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                                            <span className="text-white text-xs font-medium">Image {index + 1}</span>
                                        </div>
                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-lg">
                                                Click to enlarge
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </SectionCard>
                    )}

                    {/* Pickup & Delivery */}
                    <SectionCard title="Pickup & Delivery" icon={MapPin}>
                        <div className="space-y-2">
                            <InfoRow label="Pickup" value={`${lead.pickup_city}, ${lead.pickup_state}`} />
                            <InfoRow label="Delivery" value={`${lead.delivery_city}, ${lead.delivery_state}`} />
                            <InfoRow label="Available From" value={lead.pickup_from ? new Date(lead.pickup_from).toLocaleDateString() : 'N/A'} />
                            <InfoRow label="Available To" value={lead.pickup_to ? new Date(lead.pickup_to).toLocaleDateString() : 'N/A'} />
                            <InfoRow label="Lowest Offer" value={lead.lowest_offer ? `$${lead.lowest_offer}` : 'N/A'} />
                            <InfoRow label="Service Type" value={lead.service_type || 'N/A'} />
                        </div>
                    </SectionCard>

                    {/* Dealer Information */}
                    {lead.dealership_name && (
                        <SectionCard title="Dealer Information" icon={Building2}>
                            <div className="space-y-2">
                                <InfoRow label="Dealer Name" value={lead.dealership_name} />
                                <InfoRow label="Phone" value={lead.dealership_phone || 'N/A'} />
                                <InfoRow label="Address" value={lead.dealership_address || 'N/A'} />
                            </div>
                        </SectionCard>
                    )}

                    {/* Assignment Details */}
                    <SectionCard title="Assignment Details" icon={UserCircle}>
                        <div className="space-y-2">
                            <InfoRow label="Created By" value={lead.uship_agent?.name || 'N/A'} />
                            <InfoRow label="Assigned To" value={lead.sales_agent?.name || 'Unassigned'} />
                            <InfoRow label="UShip Listing ID" value={lead.uship_listing_id || 'N/A'} />
                            {lead.notes && (
                                <div className="pt-2 border-t border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Notes</p>
                                    <p className="text-sm text-foreground whitespace-pre-wrap">{lead.notes}</p>
                                </div>
                            )}
                        </div>
                    </SectionCard>

                    {/* Reassign */}
                    <SectionCard title="Reassign Lead" icon={User}>
                        <div className="space-y-3">
                            <select
                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                onChange={(e) => handleAssign(e.target.value)}
                            >
                                <option value="">Select Sales Agent</option>
                                {salesAgents.map(a => (
                                    <option key={a.id} value={String(a.id)}>
                                        {a.name} ({a.email})
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-muted-foreground">Select a sales agent to reassign this lead.</p>
                        </div>
                    </SectionCard>
                </div>

                {/* Back Button */}
                <div className="pt-4 border-t border-border">
                    <Link
                        href="/uship/leads"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Back to Leads
                    </Link>
                </div>
            </div>
        </>
    );
}