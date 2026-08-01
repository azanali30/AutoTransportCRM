import React from 'react';
import { categoryConfigs } from '@/types/uship';
import { BaseVehicleFields } from './BaseVehicleFields';

interface BoatFieldsProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function BoatFields({ data, onChange, errors }: BoatFieldsProps) {
    return (
        <BaseVehicleFields
            config={categoryConfigs.boat}
            data={data}
            onChange={onChange}
            errors={errors}
        />
    );
}