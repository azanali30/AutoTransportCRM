import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Bell } from 'lucide-react';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const user = (auth as any)?.user;
    const role = user?.role ?? 'sales_agent';

    const [unreadCount, setUnreadCount] = useState<number>(0);

    // Map role -> notifications route prefix + unread endpoint
    const roleConfig: Record<string, { notifications: string; unread: string }> = {
        admin: { notifications: '/admin/notifications', unread: '/admin/notifications/unread' },
        sales_agent: { notifications: '/sales/notifications', unread: '/sales/notifications/unread' },
        dispatcher: { notifications: '/dispatch/notifications', unread: '/dispatch/notifications/unread' },
        uship_agent: { notifications: '/uship/notifications', unread: '/uship/notifications/unread' },
    };

    const config = roleConfig[role] ?? roleConfig.sales_agent;

    const fetchUnreadCount = () => {
        fetch(config.unread, {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data) {
                    // Support either { count: n } or { data: [...] } shaped responses
                    const count =
                        typeof data.count === 'number'
                            ? data.count
                            : Array.isArray(data.data)
                              ? data.data.length
                              : Array.isArray(data)
                                ? data.length
                                : 0;
                    setUnreadCount(count);
                }
            })
            .catch(() => {
                // Silently ignore — don't break the header if this fails
            });
    };

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 30000); // poll every 30s
        return () => clearInterval(interval);
    }, [config.unread]);

    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <Link
                href={config.notifications}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </Link>
        </header>
    );
}