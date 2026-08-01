import React from 'react';
import { categoryConfigs } from '@/types/uship';
import { BaseVehicleFields } from './BaseVehicleFields';

interface RVFieldsProps {
    data: any;
    onChange: (field: string, value: any) => void;
    errors: Record<string, string>;
}

export function RVFields({ data, onChange, errors }: RVFieldsProps) {
    return (
        <BaseVehicleFields
            config={categoryConfigs.rv}
            data={data}
            onChange={onChange}
            errors={errors}
        />
    );
}