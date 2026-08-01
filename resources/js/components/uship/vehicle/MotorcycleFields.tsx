import React from 'react';
import { categoryConfigs } from '@/types/uship';
import { BaseVehicleFields } from './BaseVehicleFields';

interface MotorcycleFieldsProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function MotorcycleFields({ data, onChange, errors }: MotorcycleFieldsProps) {
    return (
        <BaseVehicleFields
            config={categoryConfigs.motorcycle}
            data={data}
            onChange={onChange}
            errors={errors}
        />
    );
}