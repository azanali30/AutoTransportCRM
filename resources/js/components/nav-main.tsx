import { Link } from '@inertiajs/react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

export function NavMain({ items, groupLabel }: { items: NavItem[]; groupLabel?: string }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <nav className="flex flex-col gap-1 px-2">
            {groupLabel && (
                <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {groupLabel}
                </div>
            )}
            {items.map((item) => (
                <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        isCurrentUrl(item.href)
                            ? 'bg-muted text-foreground font-medium'
                            : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    )}
                >
                    {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{item.title}</span>
                </Link>
            ))}
        </nav>
    );
}