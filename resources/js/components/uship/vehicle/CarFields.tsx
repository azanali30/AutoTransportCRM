import React from 'react';
import { categoryConfigs } from '@/types/uship';
import { BaseVehicleFields } from './BaseVehicleFields';

interface CarFieldsProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function CarFields({ data, onChange, errors }: CarFieldsProps) {
    return (
        <BaseVehicleFields
            config={categoryConfigs.cars}
            data={data}
            onChange={onChange}
            errors={errors}
        />
    );
}