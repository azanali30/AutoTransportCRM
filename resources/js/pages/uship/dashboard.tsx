import { Head, Link, router } from '@inertiajs/react';
import { Ship, Anchor, Bell, Users, Plus, Eye, ArrowRight, Calendar, DollarSign } from 'lucide-react';
import { useEffect, useState } from 'react';

type Stats = {
    totalLeads: number;
    assignedLeads: number;
    completedLeads: number;
    pendingLeads: number;
    todayLeads?: number;
    activeBookings?: number;
    revenue?: number;
};

type Props = {
    stats: Stats;
    recentLeads: any[];
    todayLeadsCount?: number;
};

export default function UshipDashboard({ stats, recentLeads, todayLeadsCount = 0 }: Props) {
    const [todayLeads, setTodayLeads] = useState(todayLeadsCount || 0);
    const [loading, setLoading] = useState(todayLeadsCount ? false : true);

    useEffect(() => {
        // Only fetch if not provided via props
        if (!todayLeadsCount) {
            const fetchTodayLeads = async () => {
                try {
                    const response = await fetch('/uship/today-leads-count');

                    if (!response.ok) {
                        throw new Error('Failed to fetch today leads');
                    }

                    const data = await response.json();
                    setTodayLeads(data.count || 0);
                } catch (error) {
                    console.error('Error fetching today leads:', error);
                    setTodayLeads(0);
                } finally {
                    setLoading(false);
                }
            };

            fetchTodayLeads();
        } else {
            setLoading(false);
        }
    }, [todayLeadsCount]);

    // Use todayLeads from stats if available
    const displayTodayLeads = todayLeads || stats?.todayLeads || 0;

    return (
        <>
            <Head title="UShip Dashboard" />
            <div className="flex flex-col gap-5 p-6">
                {/* Header with New Lead Button */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / UShip / <span className="font-medium text-foreground">Dashboard</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">UShip Dashboard</h1>
                    </div>
                    <Link
                        href="/uship/leads/create"
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> New Lead
                    </Link>
                </div>

                {/* Stats Cards - Now 5 Cards including Today's Leads */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* ✅ Today's Leads - NEW CARD */}
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-orange-100 p-3">
                                <Calendar className="h-6 w-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Today's Leads</p>
                                <p className="text-2xl font-bold">{loading ? '...' : displayTodayLeads}</p>
                                <p className="text-xs text-muted-foreground">New leads from uShip today</p>
                            </div>
                        </div>
                    </div>

                    {/* Total Leads */}
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-100 p-3">
                                <Ship className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Leads</p>
                                <p className="text-2xl font-bold">{stats?.totalLeads || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Assigned Leads */}
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-yellow-100 p-3">
                                <Anchor className="h-6 w-6 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Assigned Leads</p>
                                <p className="text-2xl font-bold">{stats?.assignedLeads || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Completed */}
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-green-100 p-3">
                                <Users className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Completed</p>
                                <p className="text-2xl font-bold">{stats?.completedLeads || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Pending */}
                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-red-100 p-3">
                                <Bell className="h-6 w-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold">{stats?.pendingLeads || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Leads */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                        <h2 className="text-lg font-semibold">Recent UShip Leads</h2>
                        <div className="flex items-center gap-3">
                            <Link 
                                href="/uship/leads" 
                                className="text-sm text-primary hover:underline flex items-center gap-1"
                            >
                                View All <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/uship/leads/create"
                                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                                style={{ background: '#00AEEF' }}
                            >
                                <Plus className="h-3 w-3" /> New Lead
                            </Link>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">#</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Vehicle</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Pickup</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Delivery</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentLeads?.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                                            No leads available. <Link href="/uship/leads/create" className="text-primary hover:underline">Create your first lead</Link>
                                        </td>
                                    </tr>
                                ) : (
                                    recentLeads?.map((lead, idx) => (
                                        <tr key={lead.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3 text-sm text-muted-foreground">{idx + 1}</td>
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm font-medium">{lead.customer_name || 'N/A'}</p>
                                                    <p className="text-xs text-muted-foreground">{lead.customer_phone || ''}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {lead.year && lead.make && lead.model ? (
                                                    `${lead.year} ${lead.make} ${lead.model}`
                                                ) : (
                                                    <span className="text-muted-foreground">N/A</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {lead.pickup_city && lead.pickup_state ? (
                                                    `${lead.pickup_city}, ${lead.pickup_state}`
                                                ) : (
                                                    <span className="text-muted-foreground">N/A</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {lead.delivery_city && lead.delivery_state ? (
                                                    `${lead.delivery_city}, ${lead.delivery_state}`
                                                ) : (
                                                    <span className="text-muted-foreground">N/A</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    lead.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                                    lead.status === 'Assigned' ? 'bg-yellow-100 text-yellow-700' :
                                                    lead.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                                                    lead.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {lead.status || 'New'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link 
                                                    href={`/uship/leads/${lead.id}`} 
                                                    className="text-primary hover:underline text-sm flex items-center gap-1"
                                                >
                                                    <Eye className="h-3 w-3" /> View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link
                        href="/uship/leads/create"
                        className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:bg-muted/20 transition-colors flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-blue-100 p-3">
                            <Plus className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="font-semibold">Create New Lead</p>
                            <p className="text-sm text-muted-foreground">Add a new UShip lead</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </Link>
                    <Link
                        href="/uship/leads"
                        className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:bg-muted/20 transition-colors flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-green-100 p-3">
                            <Ship className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <p className="font-semibold">View All Leads</p>
                            <p className="text-sm text-muted-foreground">Manage all UShip leads</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </Link>
                    <Link
                        href="/uship/leads?status=Assigned"
                        className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:bg-muted/20 transition-colors flex items-center gap-4"
                    >
                        <div className="rounded-xl bg-yellow-100 p-3">
                            <Anchor className="h-6 w-6 text-yellow-600" />
                        </div>
                        <div>
                            <p className="font-semibold">Assigned Leads</p>
                            <p className="text-sm text-muted-foreground">View assigned leads</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </Link>
                </div>
            </div>
        </>
    );
}