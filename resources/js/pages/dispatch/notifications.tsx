// resources/js/Pages/dispatch/notifications.tsx
import { Head, router, usePage } from '@inertiajs/react';
import { Bell, Check, CheckCheck, Trash2, RefreshCw } from 'lucide-react';
import { useState } from 'react';

type NotificationItem = {
    id: number;
    title: string;
    message: string;
    type: string;
    url: string | null;
    is_read: boolean;
    created_at: string;
};

type PaginatedNotifications = {
    data: NotificationItem[];
    current_page: number;
    last_page: number;
    total: number;
};

type Props = {
    notifications: PaginatedNotifications;
    unreadCount: number;
};

export default function DispatcherNotifications({ notifications, unreadCount }: Props) {
    const [isLoading, setIsLoading] = useState(false);

    const refresh = () => {
        setIsLoading(true);
        router.reload({ onFinish: () => setIsLoading(false) });
    };

    const markAsRead = (id: number) => {
        router.patch(`/dispatch/notifications/${id}/read`, {}, { preserveScroll: true });
    };

    const markAllRead = () => {
        router.patch('/dispatch/notifications/read-all', {}, { preserveScroll: true });
    };

    const destroy = (id: number) => {
        router.delete(`/dispatch/notifications/${id}`, { preserveScroll: true });
    };

    const destroyAll = () => {
        if (confirm('Delete all notifications? This cannot be undone.')) {
            router.delete('/dispatch/notifications/delete-all', { preserveScroll: true });
        }
    };

    const handleClick = (n: NotificationItem) => {
        if (!n.is_read) markAsRead(n.id);
        if (n.url) router.visit(n.url);
    };

    const list = notifications?.data ?? [];

    // Get icon based on notification type
    const getIcon = (type: string) => {
        const icons: Record<string, string> = {
            'booking': '📋',
            'dispatch': '🚚',
            'uship_lead': '🚢',
            'payment': '💰',
            'invoice': '📄',
            'lead_assigned': '👤',
            'lead_created': '📝',
            'lead_updated': '✏️',
            'carrier_assigned': '🏢',
            'status_update': '🔄',
            'new_message': '💬',
            'quote_sent': '📨',
            'customer_registered': '👋',
            'reminder': '⏰',
            'alert': '⚠️',
            'system': '⚙️',
        };
        return icons[type] || '🔔';
    };

    // Get color based on notification type
    const getColor = (type: string) => {
        const colors: Record<string, string> = {
            'booking': '#3b82f6',
            'dispatch': '#f59e0b',
            'uship_lead': '#00AEEF',
            'payment': '#10b981',
            'invoice': '#8b5cf6',
            'lead_assigned': '#f97316',
            'lead_created': '#8B5CF6',
            'lead_updated': '#6366f1',
            'carrier_assigned': '#14b8a6',
            'status_update': '#6366f1',
            'new_message': '#06b6d4',
            'quote_sent': '#f59e0b',
            'customer_registered': '#22c55e',
            'reminder': '#eab308',
            'alert': '#ef4444',
            'system': '#64748b',
        };
        return colors[type] || '#64748b';
    };

    return (
        <>
            <Head title="Notifications" />

            <div className="flex flex-col gap-6 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-end justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Dispatch / <span className="font-medium text-foreground">Notifications</span>
                        </p>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-3">
                            <Bell className="h-6 w-6 text-[#00AEEF]" />
                            Notifications
                            {unreadCount > 0 && (
                                <span className="inline-flex items-center justify-center rounded-full bg-[#00AEEF] px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {unreadCount}
                                </span>
                            )}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={refresh}
                            disabled={isLoading}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border bg-black hover:bg-gray-900 transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        {list.length > 0 && (
                            <>
                                <button
                                    onClick={markAllRead}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border bg-black hover:bg-gray-900 transition-colors"
                                >
                                    <CheckCheck className="h-4 w-4" />
                                    Mark all read
                                </button>
                                <button
                                    onClick={destroyAll}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-red-700 text-red-400 bg-black hover:bg-red-950/20 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Clear all
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Total</p>
                        <p className="text-2xl font-bold text-white">{notifications.total}</p>
                    </div>
                    <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Unread</p>
                        <p className="text-2xl font-bold text-[#00AEEF]">{unreadCount}</p>
                    </div>
                    <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Read</p>
                        <p className="text-2xl font-bold text-green-400">{notifications.total - unreadCount}</p>
                    </div>
                </div>

                {/* List */}
                <div className="rounded-2xl border border-gray-800 bg-black shadow-lg overflow-hidden">
                    {list.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-900/50 border border-gray-800">
                                <Bell className="h-8 w-8 text-gray-600" />
                            </div>
                            <p className="text-base font-semibold text-white">No notifications</p>
                            <p className="text-sm text-gray-500">
                                You're all caught up! New notifications will appear here.
                            </p>
                        </div>
                    ) : (
                        <div>
                            {list.map((n) => {
                                const icon = getIcon(n.type);
                                const color = getColor(n.type);
                                
                                return (
                                    <div
                                        key={n.id}
                                        onClick={() => handleClick(n)}
                                        className={`flex items-start gap-4 px-6 py-4 border-b border-gray-800 last:border-0 cursor-pointer transition-all hover:bg-gray-900/50 ${
                                            !n.is_read ? 'bg-[#00AEEF]/5 border-l-4 border-l-[#00AEEF]' : ''
                                        }`}
                                    >
                                        {/* Icon */}
                                        <div 
                                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                                            style={{ backgroundColor: `${color}20` }}
                                        >
                                            {icon}
                                        </div>
                                        
                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className={`text-sm ${
                                                        n.is_read ? 'font-medium text-gray-300' : 'font-bold text-white'
                                                    }`}
                                                >
                                                    {n.title}
                                                </span>
                                                <span className="text-xs text-gray-500 whitespace-nowrap">
                                                    {new Date(n.created_at).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className={`text-sm mt-0.5 ${n.is_read ? 'text-gray-400' : 'text-gray-300'}`}>
                                                {n.message}
                                            </p>
                                            {n.type && (
                                                <span className="inline-block mt-1.5 text-[10px] font-medium uppercase tracking-wider text-gray-500 bg-gray-900/50 px-2 py-0.5 rounded">
                                                    {n.type.replace('_', ' ')}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Actions */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            {!n.is_read && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        markAsRead(n.id);
                                                    }}
                                                    title="Mark as read"
                                                    className="rounded-md p-1.5 hover:bg-gray-800 transition-colors"
                                                >
                                                    <Check className="h-4 w-4 text-gray-500 hover:text-gray-300" />
                                                </button>
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    destroy(n.id);
                                                }}
                                                title="Delete"
                                                className="rounded-md p-1.5 hover:bg-red-950/20 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4 text-gray-500 hover:text-red-400" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {notifications?.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-2">
                        <button
                            onClick={() => router.get('/dispatch/notifications', { page: notifications.current_page - 1 }, { preserveState: true })}
                            disabled={notifications.current_page === 1}
                            className="h-8 w-8 rounded-lg text-sm font-medium border border-gray-800 hover:bg-gray-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-gray-400"
                        >
                            &lt;
                        </button>
                        {Array.from({ length: notifications.last_page }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => router.get('/dispatch/notifications', { page }, { preserveState: true })}
                                className={`h-8 w-8 rounded-lg text-sm font-medium transition-all ${
                                    page === notifications.current_page
                                        ? 'bg-[#00AEEF] text-white shadow-lg shadow-[#00AEEF]/30'
                                        : 'border border-gray-800 hover:bg-gray-900 text-gray-400 hover:text-white'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            onClick={() => router.get('/dispatch/notifications', { page: notifications.current_page + 1 }, { preserveState: true })}
                            disabled={notifications.current_page === notifications.last_page}
                            className="h-8 w-8 rounded-lg text-sm font-medium border border-gray-800 hover:bg-gray-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-gray-400"
                        >
                            &gt;
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}