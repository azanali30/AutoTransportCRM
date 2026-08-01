import { Shield } from 'lucide-react';

type RoleBadgeProps = {
    role: string;
};

const roleConfig: Record<string, { color: string; label: string }> = {
    admin: { color: 'bg-purple-100 text-purple-700', label: 'Admin' },
    sales_agent: { color: 'bg-blue-100 text-blue-700', label: 'Sales Agent' },
    dispatcher: { color: 'bg-orange-100 text-orange-700', label: 'Dispatcher' },
    uship_agent: { color: 'bg-cyan-100 text-cyan-700', label: 'UShip Agent' },
};

export default function RoleBadge({ role }: RoleBadgeProps) {
    const config = roleConfig[role] || { color: 'bg-gray-100 text-gray-700', label: role };
    
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
            <Shield className="h-3 w-3 mr-1" />
            {config.label}
        </span>
    );
}