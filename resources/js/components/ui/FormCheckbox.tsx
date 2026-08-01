import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
    ({ label, error, className, ...props }, ref) => {
        return (
            <div className="flex flex-col gap-1">
                <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                    <input
                        type="checkbox"
                        ref={ref}
                        className={cn(
                            "h-4 w-4 rounded border-border bg-background",
                            "text-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/40",
                            "transition-all duration-200",
                            className
                        )}
                        {...props}
                    />
                    {label}
                </label>
                {error && <p className="text-xs text-red-500">{error}</p>}
            </div>
        );
    }
);

FormCheckbox.displayName = 'FormCheckbox';