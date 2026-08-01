import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Bell,
    CalendarPlus,
    ClipboardList,
    CreditCard,
    FileText,
    LayoutDashboard,
    Receipt,
    UserPlus,
    Users,
    Settings,
    Users as UsersIcon,
    Truck,
    UserCog,
    Ship,
    Anchor,
    BarChart3,
    FileSpreadsheet,
    User,
    LogOut,
    Plus,
    Eye,
    ListChecks,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

// ─────────────────────────────────────────
// Navigation Configurations by Role
// ─────────────────────────────────────────

// Admin Navigation
const adminNav: NavItem[] = [
    { title: 'Dashboard',    href: '/admin/dashboard', icon: LayoutDashboard },
    { title: 'Users',        href: '/admin/users',     icon: UsersIcon },
    { title: 'Customers',    href: '/admin/customers', icon: Users },
    // { title: 'Quotes',       href: '/admin/quotes',    icon: FileText },
    { title: 'Orders',       href: '/admin/bookings',    icon: ClipboardList },
    // { title: 'Dispatch',     href: '/admin/dispatch',  icon: Truck },
    { title: 'Carriers',      href: '/admin/carriers',   icon: UserCog },
    { title: 'Invoices',     href: '/admin/invoices',  icon: Receipt },
    { title: 'Payments',     href: '/admin/payments',  icon: CreditCard },
    { title: 'Notifications', href: '/admin/notifications', icon: Bell },
    { title: 'Reports',      href: '/admin/reports',   icon: BarChart3 },
];

// Sales Agent Navigation
const salesAgentNav: NavItem[] = [
    { title: 'Dashboard',           href: '/sales/dashboard', icon: LayoutDashboard },
    { title: 'My Assigned Leads',   href: '/sales/assigned-leads', icon: ListChecks },
    // { title: 'Quotes',              href: '/sales/quotes',    icon: FileText },
    { title: 'Customers',           href: '/sales/leads',     icon: Users },
    { title: 'Orders',              href: '/sales/orders',    icon: ClipboardList },
    { title: 'Invoices',            href: '/sales/invoices',  icon: Receipt },
    { title: 'Payments',            href: '/sales/payments',  icon: CreditCard },
    { title: 'Notifications',       href: '/sales/notifications', icon: Bell },
];

// Dispatcher Navigation
const dispatcherNav: NavItem[] = [
    { title: 'Dashboard',        href: '/dispatch/dashboard', icon: LayoutDashboard },
    { title: 'Orders',           href: '/dispatch/bookings',    icon: Truck },
    { title: 'Dispatch Board',   href: '/dispatch/board',     icon: ClipboardList },
    { title: 'Carrier Management', href: '/dispatch/carriers', icon: Users },
    { title: 'Notifications',    href: '/dispatch/notifications', icon: Bell },
];

// UShip Agent Navigation
const ushipAgentNav: NavItem[] = [
    { title: 'Dashboard',        href: '/uship/dashboard',   icon: LayoutDashboard },
    { title: 'UShip Leads',      href: '/uship/leads',       icon: Ship },
    { title: 'New Lead',         href: '/uship/leads/create', icon: Plus },
    { title: 'Notifications',    href: '/uship/notifications', icon: Bell },
];

// ─────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────
export function AppSidebar() {
    const { auth } = usePage().props;
    const user = (auth as any)?.user;
    const role = user?.role ?? 'sales_agent';

    // Select navigation based on role
    let navItems: NavItem[] = [];
    let dashboardRoute = '/';

    switch (role) {
        case 'admin':
            navItems = adminNav;
            dashboardRoute = '/admin/dashboard';
            break;
        case 'sales_agent':
            navItems = salesAgentNav;
            dashboardRoute = '/sales/dashboard';
            break;
        case 'dispatcher':
            navItems = dispatcherNav;
            dashboardRoute = '/dispatch/dashboard';
            break;
        case 'uship_agent':
            navItems = ushipAgentNav;
            dashboardRoute = '/uship/dashboard';
            break;
        default:
            navItems = salesAgentNav;
            dashboardRoute = '/sales/dashboard';
    }

    return (
        <Sidebar collapsible="icon" variant="inset">
            {/* Logo */}
            <SidebarHeader className="border-b border-sidebar-border pb-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardRoute} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Nav items */}
            <SidebarContent className="py-2">
                <NavMain items={navItems} groupLabel="Menu" />
            </SidebarContent>

            <SidebarSeparator />

            {/* User */}
            <SidebarFooter className="pt-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}