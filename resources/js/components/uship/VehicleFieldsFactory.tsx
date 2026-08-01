import React from 'react';
import type { VehicleCategory } from '@/types/uship';
import { BoatFields } from './vehicle/BoatFields';
import { CarFields } from './vehicle/CarFields';
import { MotorcycleFields } from './vehicle/MotorcycleFields';
import { RVFields } from './vehicle/RVFields';

interface VehicleFieldsFactoryProps {
    category: VehicleCategory;
    data: any;
    onChange: (field: string, value: any) => void;
    errors: any;
}

export function VehicleFieldsFactory({ category, data, onChange, errors }: VehicleFieldsFactoryProps) {
    switch (category) {
        case 'cars':
            return <CarFields data={data} onChange={onChange} errors={errors} />;
        case 'motorcycle':
            return <MotorcycleFields data={data} onChange={onChange} errors={errors} />;
        case 'boat':
            return <BoatFields data={data} onChange={onChange} errors={errors} />;
        case 'rv':
            return <RVFields data={data} onChange={onChange} errors={errors} />;
        default:
            return <CarFields data={data} onChange={onChange} errors={errors} />;
    }
}