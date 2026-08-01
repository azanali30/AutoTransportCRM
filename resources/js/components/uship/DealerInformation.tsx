import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { FormInput } from '@/components/ui/FormInput';

interface DealerInformationProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function DealerInformation({ data, onChange, errors }: DealerInformationProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="border border-gray-800 rounded-lg overflow-hidden">
            <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-900 hover:bg-gray-800 transition-colors"
            >
                <span className="text-sm font-medium text-gray-300">Dealer Information</span>
                {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                ) : (
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                )}
            </button>
            
            {isExpanded && (
                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                            label="Dealer Name"
                            value={data.dealership_name}
                            onChange={(e) => onChange('dealership_name', e.target.value)}
                            error={errors.dealership_name}
                            placeholder="Enter dealer name"
                        />
                        <FormInput
                            label="Dealer Phone"
                            value={data.dealership_phone}
                            onChange={(e) => onChange('dealership_phone', e.target.value)}
                            error={errors.dealership_phone}
                            placeholder="Enter dealer phone"
                        />
                    </div>
                    <FormInput
                        label="Dealer Address"
                        value={data.dealership_address}
                        onChange={(e) => onChange('dealership_address', e.target.value)}
                        error={errors.dealership_address}
                        placeholder="Enter dealer address"
                    />
                </div>
            )}
        </div>
    );
}