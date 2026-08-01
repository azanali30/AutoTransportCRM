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

export default function AdminNotifications({ notifications, unreadCount }: Props) {
    const [isLoading, setIsLoading] = useState(false);

    const refresh = () => {
        setIsLoading(true);
        router.reload({ onFinish: () => setIsLoading(false) });
    };

    const markAsRead = (id: number) => {
        router.patch(`/admin/notifications/${id}/read`, {}, { preserveScroll: true });
    };

    // ✅ FIX: Change from PATCH to POST to match route
    const markAllRead = () => {
        if (unreadCount === 0) {
            alert('No unread notifications.');
            return;
        }
        router.post('/admin/notifications/read-all', {}, { preserveScroll: true });
    };

    const destroy = (id: number) => {
        if (confirm('Delete this notification?')) {
            router.delete(`/admin/notifications/${id}`, { preserveScroll: true });
        }
    };

    const destroyAll = () => {
        if (confirm('Delete all notifications? This cannot be undone.')) {
            router.delete('/admin/notifications/delete-all', { preserveScroll: true });
        }
    };

    const handleClick = (n: NotificationItem) => {
        if (!n.is_read) markAsRead(n.id);
        if (n.url) router.visit(n.url);
    };

    const list = notifications?.data ?? [];

    return (
        <>
            <Head title="Notifications" />

            <div className="flex flex-col gap-6 p-6 max-w-full">
                {/* Header */}
                <div className="flex items-end justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home &nbsp;/&nbsp;
                            <span className="font-medium text-foreground">Notifications</span>
                        </p>
                        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                            Notifications
                            {unreadCount > 0 && (
                                <span className="ml-2 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                                    {unreadCount} unread
                                </span>
                            )}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={refresh}
                            disabled={isLoading}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        {list.length > 0 && (
                            <>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllRead}
                                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-[#00AEEF] text-white hover:opacity-90 transition-colors"
                                    >
                                        <CheckCheck className="h-4 w-4" />
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    onClick={destroyAll}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500/10 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Clear all
                                </button>
                            </>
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

                {/* List */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    {list.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                                <Bell className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-base font-semibold text-foreground">No notifications</p>
                            <p className="text-sm text-muted-foreground">
                                You're all caught up! New notifications will appear here.
                            </p>
                        </div>
                    ) : (
                        <div>
                            {list.map((n) => (
                                <div
                                    key={n.id}
                                    onClick={() => handleClick(n)}
                                    className={`flex items-start gap-3 px-6 py-4 border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-muted/40 ${
                                        !n.is_read ? 'bg-[#00AEEF]/5' : ''
                                    }`}
                                >
                                    <div
                                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                                        style={{ background: n.is_read ? 'transparent' : '#00AEEF' }}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`text-sm ${
                                                    n.is_read ? 'font-medium text-foreground' : 'font-bold text-foreground'
                                                }`}
                                            >
                                                {n.title}
                                            </span>
                                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                {new Date(n.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        {!n.is_read && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    markAsRead(n.id);
                                                }}
                                                title="Mark as read"
                                                className="rounded-md p-1.5 hover:bg-muted transition-colors"
                                            >
                                                <Check className="h-4 w-4 text-muted-foreground" />
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                destroy(n.id);
                                            }}
                                            title="Delete"
                                            className="rounded-md p-1.5 hover:bg-red-500/10 transition-colors"
                                        >
                                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {notifications?.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        {Array.from({ length: notifications.last_page }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => router.get('/admin/notifications', { page }, { preserveState: true })}
                                className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${
                                    page === notifications.current_page
                                        ? 'bg-[#00AEEF] text-white'
                                        : 'border border-border hover:bg-muted'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}