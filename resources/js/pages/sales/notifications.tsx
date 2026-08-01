// resources/js/Pages/sales/notifications.tsx
import { Head, router } from '@inertiajs/react';
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    X,
    Clock,
    Mail,
    MailOpen,
    RefreshCw,
    BellRing,
    BellOff,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Notification = {
    id: number;
    title: string;
    message: string;
    type: string;
    is_read: boolean;
    read_at: string | null;
    created_at: string;
    time_ago: string;
    icon: string;
    color: string;
    url: string | null;
    data?: any;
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

export default function Notifications({ notifications, unreadCount }: Props) {
    const [localNotifications, setLocalNotifications] = useState(notifications.data);
    const [localUnreadCount, setLocalUnreadCount] = useState(unreadCount);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

    // ✅ Poll for new notifications every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchUnreadCount();
        }, 30000);
        
        return () => clearInterval(interval);
    }, []);

    const fetchUnreadCount = async () => {
        try {
            const response = await fetch('/sales/notifications/unread');
            const data = await response.json();
            setLocalUnreadCount(data.unread);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const markAsRead = async (id: number) => {
        try {
            const response = await fetch(`/sales/notifications/${id}/read`, {
                method: 'PATCH',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            
            if (data.success) {
                setLocalNotifications(prev => 
                    prev.map(n => n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n)
                );
                setLocalUnreadCount(data.unreadCount || localUnreadCount - 1);
            }
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    // ✅ FIX: Use the correct URL from routes
    const markAllAsRead = async () => {
        if (localUnreadCount === 0) {
            alert('No unread notifications.');
            return;
        }

        if (!confirm('Mark all notifications as read?')) return;
        
        try {
            // ✅ FIX: Use the correct route URL
            const response = await fetch('/sales/notifications/read-all', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            
            if (data.success) {
                setLocalNotifications(prev => 
                    prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
                );
                setLocalUnreadCount(0);
            }
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const deleteNotification = async (id: number) => {
        if (!confirm('Delete this notification?')) return;
        
        try {
            const response = await fetch(`/sales/notifications/${id}`, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            const data = await response.json();
            
            if (data.success) {
                setLocalNotifications(prev => prev.filter(n => n.id !== id));
                setLocalUnreadCount(data.unreadCount || (localUnreadCount - (prev => prev.find(n => n.id === id && !n.is_read) ? 1 : 0)));
            }
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const deleteAll = async () => {
        if (!confirm('Delete all notifications?')) return;
        
        try {
            const response = await fetch('/sales/notifications/delete-all', {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            const data = await response.json();
            
            if (data.success) {
                setLocalNotifications([]);
                setLocalUnreadCount(0);
            }
        } catch (error) {
            console.error('Error deleting all notifications:', error);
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
            default: return '🔔';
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
            default: return '#64748b';
        }
    };

    return (
        <>
            <Head title="Notifications" />
            <div className="flex flex-col gap-5 p-6 max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / <span className="font-medium text-foreground">Notifications</span>
                        </p>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                                Notifications
                            </h1>
                            {localUnreadCount > 0 && (
                                <span className="rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {localUnreadCount} new
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {localNotifications.length > 0 && (
                            <>
                                {localUnreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                                    >
                                        <CheckCheck className="h-4 w-4" />
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    onClick={deleteAll}
                                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Delete all
                                </button>
                            </>
                        )}
                        <button
                            onClick={() => router.reload()}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Notifications List */}
                {localNotifications.length === 0 ? (
                    <div className="rounded-2xl border border-border bg-card p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                            <div className="rounded-full bg-muted p-4">
                                <BellOff className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold text-foreground">No notifications</h3>
                            <p className="text-sm text-muted-foreground">
                                You're all caught up! New notifications will appear here.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {localNotifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`group rounded-xl border border-border bg-card p-4 hover:shadow-md transition-all ${
                                    !notification.is_read ? 'border-l-4' : ''
                                }`}
                                style={{
                                    borderLeftColor: !notification.is_read ? getTypeColor(notification.type) : 'transparent',
                                    borderLeftWidth: !notification.is_read ? '4px' : '1px',
                                }}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Icon */}
                                    <div
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
                                        style={{ backgroundColor: `${getTypeColor(notification.type)}20` }}
                                    >
                                        {getTypeIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h4 className="text-sm font-semibold text-foreground">
                                                    {notification.title}
                                                </h4>
                                                <p className="text-sm text-muted-foreground mt-0.5">
                                                    {notification.message}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {!notification.is_read && (
                                                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                                                )}
                                                <button
                                                    onClick={() => markAsRead(notification.id)}
                                                    className="rounded-md p-1 text-muted-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100"
                                                    title={notification.is_read ? 'Mark as unread' : 'Mark as read'}
                                                >
                                                    {notification.is_read ? (
                                                        <MailOpen className="h-4 w-4" />
                                                    ) : (
                                                        <Mail className="h-4 w-4" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => deleteNotification(notification.id)}
                                                    className="rounded-md p-1 text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Delete"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {notification.time_ago || new Date(notification.created_at).toLocaleDateString()}
                                            </span>
                                            {notification.is_read && (
                                                <span className="text-xs text-green-600 flex items-center gap-1">
                                                    <Check className="h-3 w-3" />
                                                    Read
                                                </span>
                                            )}
                                            {notification.url && (
                                                <a
                                                    href={notification.url}
                                                    className="text-xs text-[#00AEEF] hover:underline"
                                                >
                                                    View details →
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {notifications.last_page > 1 && (
                    <div className="flex items-center justify-between border-t border-border pt-4">
                        <p className="text-xs text-muted-foreground">
                            Showing {notifications.from || 0} to {notifications.to || 0} of {notifications.total || 0}
                        </p>
                        <div className="flex gap-1">
                            {[...Array(notifications.last_page)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        router.get('/sales/notifications', { page: i + 1 });
                                    }}
                                    className={`px-3 py-1 rounded-lg text-sm ${
                                        notifications.current_page === i + 1
                                            ? 'bg-[#00AEEF] text-white'
                                            : 'border border-border hover:bg-muted'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}