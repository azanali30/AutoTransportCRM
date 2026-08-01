import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'NexRoute CRM';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),

    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),

    layout: (name) => {
        if (name.startsWith('sales/')) {
            return AppLayout;
        }
        if (name.startsWith('dispatch/')) {
            return AppLayout;
        }
        if (name.startsWith('admin/')) {
            return AppLayout;
        }
        if (name.startsWith('uship/')) {
            return AppLayout;
        }
        if (name === 'welcome') {
            return null;
        }
        if (name.startsWith('auth/')) {
            return AuthLayout;
        }
        if (name.startsWith('settings/')) {
            return [AppLayout, SettingsLayout];
        }
        return AppLayout;
    },

    setup({ el, App, props }) {
        createRoot(el).render(
            <TooltipProvider delayDuration={0}>
                <App {...props} />
                <Toaster />
            </TooltipProvider>,
        );
    },

    progress: {
        color: '#00AEEF',
    },
});

initializeTheme();