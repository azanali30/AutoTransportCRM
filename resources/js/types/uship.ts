export interface UshipLeadFormData {
    assigned_by: string;
    sales_agent_id: string;
    status: string;
    uship_listing_id: string;
    pickup_city: string;
    pickup_state: string;
    delivery_city: string;
    delivery_state: string;
    pickup_from: string;
    pickup_to: string;
    lowest_offer: string;
    service_type: string;
    dealership_name: string;
    dealership_address: string;
    dealership_phone: string;
    category: VehicleCategory;
    year: string;
    make: string;
    model: string;
    vin: string;
    stock: string;
    vehicle_runs: boolean;
    modified: boolean;
    sidecar: boolean;
    trike: boolean;
    on_trailer: boolean;
    length: string;
    width: string;
    height: string;
    ground_clearance: string;
    wheel_base: string;
    curb_weight: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    notes: string;
}

export type VehicleCategory = 'cars' | 'motorcycle' | 'boat' | 'rv';

export interface VehicleFieldConfig {
    showYear: boolean;
    showMake: boolean;
    showModel: boolean;
    showVIN: boolean;
    showStock: boolean;
    showLength: boolean;
    showWidth: boolean;
    showHeight: boolean;
    showGroundClearance: boolean;
    showWheelBase: boolean;
    showCurbWeight: boolean;
    showVehicleRuns: boolean;
    showModified: boolean;
    showSidecar: boolean;
    showTrike: boolean;
    showOnTrailer: boolean;
}

export const categoryConfigs: Record<VehicleCategory, VehicleFieldConfig> = {
    cars: {
        showYear: true,
        showMake: true,
        showModel: true,
        showVIN: true,
        showStock: true,
        showLength: true,
        showWidth: true,
        showHeight: true,
        showGroundClearance: true,
        showWheelBase: true,
        showCurbWeight: true,
        showVehicleRuns: true,
        showModified: true,
        showSidecar: false,
        showTrike: false,
        showOnTrailer: false,
    },
    motorcycle: {
        showYear: true,
        showMake: true,
        showModel: true,
        showVIN: true,
        showStock: true,
        showLength: false,
        showWidth: false,
        showHeight: false,
        showGroundClearance: false,
        showWheelBase: false,
        showCurbWeight: false,
        showVehicleRuns: true,
        showModified: true,
        showSidecar: true,
        showTrike: true,
        showOnTrailer: false,
    },
    boat: {
        showYear: true,
        showMake: true,
        showModel: true,
        showVIN: true,
        showStock: true,
        showLength: true,
        showWidth: true,
        showHeight: true,
        showGroundClearance: false,
        showWheelBase: false,
        showCurbWeight: false,
        showVehicleRuns: false,
        showModified: false,
        showSidecar: false,
        showTrike: false,
        showOnTrailer: true,
    },
    rv: {
        showYear: true,
        showMake: true,
        showModel: true,
        showVIN: true,
        showStock: true,
        showLength: true,
        showWidth: true,
        showHeight: true,
        showGroundClearance: true,
        showWheelBase: false,
        showCurbWeight: false,
        showVehicleRuns: true,
        showModified: true,
        showSidecar: false,
        showTrike: false,
        showOnTrailer: false,
    },
};