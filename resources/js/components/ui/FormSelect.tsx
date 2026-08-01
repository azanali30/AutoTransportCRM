import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: Array<{ value: string; label: string }>;
    error?: string;
    required?: boolean;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
    ({ label, options, error, required, className, ...props }, ref) => {
        return (
            <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-300">
                    {label}
                    {required && <span className="text-red-400 ml-1">*</span>}
                </label>
                <div className="relative">
                    <select
                        ref={ref}
                        className={cn(
                            "w-full appearance-none rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white",
                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                            "transition-all duration-200",
                            error && "border-red-500 ring-red-500/20",
                            className
                        )}
                        {...props}
                    >
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
                {error && <p className="text-xs text-red-400">{error}</p>}
            </div>
        );
    }
);

FormSelect.displayName = 'FormSelect';