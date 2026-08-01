import { FormInput } from '@/components/ui/FormInput';

interface CustomerInformationProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function CustomerInformation({ data, onChange, errors }: CustomerInformationProps) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Customer Name"
                    value={data.customer_name}
                    onChange={(e) => onChange('customer_name', e.target.value)}
                    error={errors.customer_name}
                    required
                    placeholder="Enter customer name"
                />
                <FormInput
                    label="Customer Phone"
                    value={data.customer_phone}
                    onChange={(e) => onChange('customer_phone', e.target.value)}
                    error={errors.customer_phone}
                    required
                    placeholder="Enter customer phone"
                />
            </div>
            <FormInput
                label="Customer Email"
                type="email"
                value={data.customer_email}
                onChange={(e) => onChange('customer_email', e.target.value)}
                error={errors.customer_email}
                placeholder="Enter customer email"
            />
        </div>
    );
}