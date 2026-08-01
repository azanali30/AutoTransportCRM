import { FormInput } from '@/components/ui/FormInput';
import { FormSelect } from '@/components/ui/FormSelect';

interface PickupInformationProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function PickupInformation({ data, onChange, errors }: PickupInformationProps) {
    const serviceTypeOptions = [
        { value: 'Open', label: 'Open' },
        { value: 'Enclosed', label: 'Enclosed' },
        { value: 'Tow Away', label: 'Tow Away' },
    ];

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Pickup City"
                    value={data.pickup_city}
                    onChange={(e) => onChange('pickup_city', e.target.value)}
                    error={errors.pickup_city}
                    required
                    placeholder="Enter pickup city"
                />
                <FormInput
                    label="Pickup State"
                    value={data.pickup_state}
                    onChange={(e) => onChange('pickup_state', e.target.value)}
                    error={errors.pickup_state}
                    required
                    placeholder="Enter pickup state"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Delivery City"
                    value={data.delivery_city}
                    onChange={(e) => onChange('delivery_city', e.target.value)}
                    error={errors.delivery_city}
                    required
                    placeholder="Enter delivery city"
                />
                <FormInput
                    label="Delivery State"
                    value={data.delivery_state}
                    onChange={(e) => onChange('delivery_state', e.target.value)}
                    error={errors.delivery_state}
                    required
                    placeholder="Enter delivery state"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Available Pickup From"
                    type="date"
                    value={data.pickup_from}
                    onChange={(e) => onChange('pickup_from', e.target.value)}
                    error={errors.pickup_from}
                />
                <FormInput
                    label="Available Pickup To"
                    type="date"
                    value={data.pickup_to}
                    onChange={(e) => onChange('pickup_to', e.target.value)}
                    error={errors.pickup_to}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Lowest Quote / Offer"
                    type="number"
                    value={data.lowest_offer}
                    onChange={(e) => onChange('lowest_offer', e.target.value)}
                    error={errors.lowest_offer}
                    placeholder="0.00"
                    step="0.01"
                />
                <FormSelect
                    label="Service Type"
                    options={serviceTypeOptions}
                    value={data.service_type}
                    onChange={(e) => onChange('service_type', e.target.value)}
                    error={errors.service_type}
                />
            </div>
        </div>
    );
}