import React from 'react';
import { FormCheckbox } from '@/components/ui/FormCheckbox';
import { FormInput } from '@/components/ui/FormInput';
import type { VehicleFieldConfig } from '@/types/uship';

interface BaseVehicleFieldsProps {
    config: VehicleFieldConfig;
    data: any;
    onChange: (field: string, value: any) => void;
    errors: any;
}

export function BaseVehicleFields({ config, data, onChange, errors }: BaseVehicleFieldsProps) {
    const getError = (field: string): string | undefined => {
        return errors?.[field];
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {config.showYear && (
                    <FormInput
                        label="Year"
                        type="number"
                        value={data.year}
                        onChange={(e) => onChange('year', e.target.value)}
                        error={getError('year')}
                        required
                        placeholder="e.g., 2024"
                    />
                )}
                {config.showMake && (
                    <FormInput
                        label="Make"
                        value={data.make}
                        onChange={(e) => onChange('make', e.target.value)}
                        error={errors.make}
                        required
                        placeholder="e.g., Toyota"
                    />
                )}
                {config.showModel && (
                    <FormInput
                        label="Model"
                        value={data.model}
                        onChange={(e) => onChange('model', e.target.value)}
                        error={errors.model}
                        required
                        placeholder="e.g., Camry"
                    />
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.showVIN && (
                    <FormInput
                        label="VIN"
                        value={data.vin}
                        onChange={(e) => onChange('vin', e.target.value)}
                        error={errors.vin}
                        placeholder="Enter VIN"
                    />
                )}
                {config.showStock && (
                    <FormInput
                        label="Stock Number"
                        value={data.stock}
                        onChange={(e) => onChange('stock', e.target.value)}
                        error={errors.stock}
                        placeholder="Enter stock number"
                    />
                )}
            </div>

            {(config.showLength || config.showWidth || config.showHeight || config.showGroundClearance || config.showWheelBase || config.showCurbWeight) && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {config.showLength && (
                        <FormInput
                            label="Length (ft)"
                            type="number"
                            value={data.length}
                            onChange={(e) => onChange('length', e.target.value)}
                            error={errors.length}
                            placeholder="0.0"
                            step="0.1"
                        />
                    )}
                    {config.showWidth && (
                        <FormInput
                            label="Width (ft)"
                            type="number"
                            value={data.width}
                            onChange={(e) => onChange('width', e.target.value)}
                            error={errors.width}
                            placeholder="0.0"
                            step="0.1"
                        />
                    )}
                    {config.showHeight && (
                        <FormInput
                            label="Height (ft)"
                            type="number"
                            value={data.height}
                            onChange={(e) => onChange('height', e.target.value)}
                            error={errors.height}
                            placeholder="0.0"
                            step="0.1"
                        />
                    )}
                    {config.showGroundClearance && (
                        <FormInput
                            label="Ground Clearance (in)"
                            type="number"
                            value={data.ground_clearance}
                            onChange={(e) => onChange('ground_clearance', e.target.value)}
                            error={errors.ground_clearance}
                            placeholder="0.0"
                            step="0.1"
                        />
                    )}
                    {config.showWheelBase && (
                        <FormInput
                            label="Wheel Base (in)"
                            type="number"
                            value={data.wheel_base}
                            onChange={(e) => onChange('wheel_base', e.target.value)}
                            error={errors.wheel_base}
                            placeholder="0.0"
                            step="0.1"
                        />
                    )}
                    {config.showCurbWeight && (
                        <FormInput
                            label="Curb Weight (lbs)"
                            type="number"
                            value={data.curb_weight}
                            onChange={(e) => onChange('curb_weight', e.target.value)}
                            error={errors.curb_weight}
                            placeholder="0"
                        />
                    )}
                </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {config.showVehicleRuns && (
                    <FormCheckbox
                        label="Vehicle Runs"
                        checked={data.vehicle_runs}
                        onChange={(e) => onChange('vehicle_runs', e.target.checked)}
                    />
                )}
                {config.showModified && (
                    <FormCheckbox
                        label="Modified"
                        checked={data.modified}
                        onChange={(e) => onChange('modified', e.target.checked)}
                    />
                )}
                {config.showSidecar && (
                    <FormCheckbox
                        label="Sidecar"
                        checked={data.sidecar}
                        onChange={(e) => onChange('sidecar', e.target.checked)}
                    />
                )}
                {config.showTrike && (
                    <FormCheckbox
                        label="Trike"
                        checked={data.trike}
                        onChange={(e) => onChange('trike', e.target.checked)}
                    />
                )}
                {config.showOnTrailer && (
                    <FormCheckbox
                        label="On Trailer"
                        checked={data.on_trailer}
                        onChange={(e) => onChange('on_trailer', e.target.checked)}
                    />
                )}
            </div>
        </div>
    );
}