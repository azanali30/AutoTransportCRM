import { Head, Link, router } from '@inertiajs/react';
import { 
    Bell, 
    Check, 
    CheckCheck, 
    Trash2, 
    X, 
    ChevronLeft, 
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    RefreshCw,
    BellOff,
    Clock,
} from 'lucide-react';
import { useState } from 'react';

type Notification = {
    id: number;
    title: string;
    message: string;
    type: string;
    is_read: boolean;
    created_at: string;
    url: string | null;
};

type Props = {
    notifications: {
        data: Notification[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    unreadCount: number;
};

export default function NotificationsPage({ notifications, unreadCount }: Props) {
    const [loading, setLoading] = useState<number | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const refresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['notifications', 'unreadCount'],
            onFinish: () => setIsRefreshing(false),
        });
    };

    // ✅ Fix: Use correct URL with /sales prefix
    const markAsRead = (id: number) => {
        setLoading(id);
        router.patch(`/sales/notifications/${id}/read`, {}, {
            preserveScroll: true,
            onFinish: () => setLoading(null),
        });
    };

    // ✅ Fix: Use correct URL with /sales prefix
    const markAllRead = () => {
        if (unreadCount === 0) {
            alert('No unread notifications.');
            return;
        }
        if (!confirm('Mark all notifications as read?')) return;
        
        router.post('/sales/notifications/mark-all-read', {}, {
            preserveScroll: true,
        });
    };

    // ✅ Fix: Use correct URL with /sales prefix
    const deleteNotification = (id: number) => {
        if (confirm('Are you sure you want to delete this notification?')) {
            router.delete(`/sales/notifications/${id}`, {
                preserveScroll: true,
            });
        }
    };

    // ✅ Fix: Use correct URL with /sales prefix
    const deleteAll = () => {
        if (notifications.total === 0) {
            alert('No notifications to delete.');
            return;
        }
        if (confirm('Are you sure you want to delete all notifications?')) {
            router.delete('/sales/notifications/delete-all', {
                preserveScroll: true,
            });
        }
    };

    const getTypeColor = (type: string) => {
        switch(type) {
            case 'booking': return '#3b82f6';
            case 'dispatch': return '#f59e0b';
            case 'uship_lead': return '#00AEEF';
            case 'payment': return '#10b981';
            case 'invoice': return '#8b5cf6';
            case 'lead_assigned': return '#f97316';
            case 'status_update': return '#6366f1';
            case 'new_message': return '#06b6d4';
            case 'alert': return '#ef4444';
            default: return '#64748b';
        }
    };

    const getTypeIcon = (type: string) => {
        switch(type) {
            case 'booking': return '📋';
            case 'dispatch': return '🚚';
            case 'uship_lead': return '🚢';
            case 'payment': return '💰';
            case 'invoice': return '📄';
            case 'lead_assigned': return '👤';
            case 'status_update': return '🔄';
            case 'new_message': return '💬';
            case 'alert': return '⚠️';
            default: return '🔔';
        }
    };

    return (
        <>
            <Head title="Notifications" />
            <div className="flex flex-col gap-5 p-6 max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / <span className="font-medium text-foreground">Notifications</span>
                        </p>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                                <Bell className="h-6 w-6 text-[#00AEEF]" />
                                Notifications
                            </h1>
                            {unreadCount > 0 && (
                                <span className="rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {unreadCount} new
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            Total: {notifications.total} notifications
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={refresh}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllRead}
                                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium bg-[#00AEEF] text-white hover:opacity-90 transition-colors"
                            >
                                <CheckCheck className="h-4 w-4" />
                                Mark All Read
                            </button>
                        )}
                        {notifications.total > 0 && (
                            <button
                                onClick={deleteAll}
                                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500/10 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                Clear All
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-2xl font-bold text-foreground">{notifications.total}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <p className="text-sm text-muted-foreground">Unread</p>
                        <p className="text-2xl font-bold text-yellow-400">{unreadCount}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                        <p className="text-sm text-muted-foreground">Read</p>
                        <p className="text-2xl font-bold text-green-400">{notifications.total - unreadCount}</p>
                    </div>
                </div>

                {/* Notifications List */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    {notifications.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="rounded-full bg-muted p-4 mb-4">
                                <BellOff className="h-12 w-12 text-muted-foreground/50" />
                            </div>
                            <p className="text-base font-semibold text-foreground">No notifications</p>
                            <p className="text-sm text-muted-foreground">You're all caught up!</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {notifications.data.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`flex items-start gap-4 px-5 py-4 transition-colors ${
                                        !notification.is_read ? 'bg-[#00AEEF]/5 hover:bg-[#00AEEF]/10' : 'hover:bg-muted/20'
                                    } ${notification.url ? 'cursor-pointer' : ''}`}
                                    onClick={() => {
                                        if (notification.url) {
                                            if (!notification.is_read) {
                                                markAsRead(notification.id);
                                            }
                                            router.get(notification.url);
                                        }
                                    }}
                                >
                                    {/* Icon */}
                                    <div 
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
                                        style={{ backgroundColor: `${getTypeColor(notification.type)}20` }}
                                    >
                                        {getTypeIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h4 className={`text-sm font-semibold ${
                                                    !notification.is_read ? 'text-foreground' : 'text-muted-foreground'
                                                }`}>
                                                    {notification.title}
                                                </h4>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {notification.message}
                                                </p>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className="text-xs text-muted-foreground/70 flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {new Date(notification.created_at).toLocaleString()}
                                                    </span>
                                                    {!notification.is_read && (
                                                        <span className="text-xs bg-[#00AEEF]/10 text-[#00AEEF] px-2 py-0.5 rounded-full">
                                                            New
                                                        </span>
                                                    )}
                                                    {notification.is_read && (
                                                        <span className="text-xs text-green-500 flex items-center gap-1">
                                                            <Check className="h-3 w-3" />
                                                            Read
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                {!notification.is_read && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            markAsRead(notification.id);
                                                        }}
                                                        disabled={loading === notification.id}
                                                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-blue-100 hover:text-blue-600 transition-colors"
                                                        title="Mark as read"
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteNotification(notification.id);
                                                    }}
                                                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-red-100 hover:text-red-600 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                        {notification.url && (
                                            <Link
                                                href={notification.url}
                                                className="text-xs text-[#00AEEF] hover:underline mt-1 inline-block"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                View Details →
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {notifications.total > notifications.per_page && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                            <p className="text-xs text-muted-foreground">
                                Showing <span className="font-medium text-foreground">{notifications.from ?? 0}</span> to{' '}
                                <span className="font-medium text-foreground">{notifications.to ?? 0}</span> of{' '}
                                <span className="font-medium text-foreground">{notifications.total}</span> entries
                            </p>
                            <div className="flex items-center gap-1">
                                <button
                                    disabled={notifications.current_page === 1}
                                    onClick={() => router.get('/sales/notifications', { page: 1 })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronsLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    disabled={notifications.current_page === 1}
                                    onClick={() => router.get('/sales/notifications', { page: notifications.current_page - 1 })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <span className="px-3 text-sm text-muted-foreground">
                                    {notifications.current_page} / {notifications.last_page}
                                </span>
                                <button
                                    disabled={notifications.current_page === notifications.last_page}
                                    onClick={() => router.get('/sales/notifications', { page: notifications.current_page + 1 })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    disabled={notifications.current_page === notifications.last_page}
                                    onClick={() => router.get('/sales/notifications', { page: notifications.last_page })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronsRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}