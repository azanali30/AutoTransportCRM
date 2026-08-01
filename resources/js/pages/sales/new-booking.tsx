    import { Head, Link, useForm } from '@inertiajs/react';
    import { Plus, Trash2, Car, Ship, Phone } from 'lucide-react';
    import { useState } from 'react';

    type CustomerOption = { id: number; name: string; phone: string | null; email: string | null };
    type Props = { customers: CustomerOption[] };

    // ── Reusable field components ─────────────────────────────────

    function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
        return (
            <label className="mb-1 block text-sm font-medium text-foreground">
                {children}
                {required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
        );
    }

    function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
        return (
            <input
                {...props}
                className={`w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            />
        );
    }

    function Select({ children, className = '', ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
        return (
            <select
                {...props}
                className={`w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            >
                {children}
            </select>
        );
    }

    function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
        return (
            <textarea
                {...props}
                rows={3}
                className={`w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-y disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            />
        );
    }

    function PhoneInput({ placeholder = '201-555-0123', disabled }: { placeholder?: string; disabled?: boolean }) {
        return (
            <div className={`flex rounded-lg border border-border overflow-hidden ${disabled ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-1.5 border-r border-border bg-muted px-2.5 py-2 text-sm text-muted-foreground shrink-0">
                    🇺🇸 <span>+1</span>
                </div>
                <input
                    type="tel"
                    placeholder={placeholder}
                    disabled={disabled}
                    className="flex-1 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
                />
            </div>
        );
    }

    function SectionCard({ title, titleColor = '#00AEEF', children }: {
        title: string;
        titleColor?: string;
        children: React.ReactNode;
    }) {
        return (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <h2 className="mb-5 text-base font-bold" style={{ color: titleColor }}>
                    {title}
                </h2>
                {children}
            </div>
        );
    }

    // ── Vehicle block ─────────────────────────────────────────────

    type Vehicle = {
        brand: string;
        model: string;
        make_year: string;
        vin: string;
        licence_number: string;
        color: string;
        brakes: string;
        running_condition: string;
        rolls: string;
        powered_by: string;
        additional_info: string;
    };

    const emptyVehicle = (): Vehicle => ({
        brand: '',
        model: '',
        make_year: '',
        vin: '',
        licence_number: '',
        color: '',
        brakes: '',
        running_condition: '',
        rolls: '',
        powered_by: '',
        additional_info: '',
    });

    function VehicleBlock({
        index, total, vehicle, onChange, onRemove,
    }: {
        index: number;
        total: number;
        vehicle: Vehicle;
        onChange: (v: Vehicle) => void;
        onRemove: () => void;
    }) {
        const set = (key: keyof Vehicle, val: string) => onChange({ ...vehicle, [key]: val });
        const years = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

        return (
            <div className="rounded-xl border border-border bg-background p-5">
                {/* Block header */}
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Car className="h-4 w-4 text-[#00AEEF]" />
                        Vehicle {index + 1} of {total}
                    </div>
                    {total > 1 && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition-colors hover:bg-red-100"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Row 1 */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                    <div className="md:col-span-1">
                        <FormLabel required>Vehicle Brand</FormLabel>
                        <Input value={vehicle.brand} onChange={e => set('brand', e.target.value)} placeholder="e.g. Ford" />
                    </div>
                    <div className="md:col-span-1">
                        <FormLabel required>Model Name</FormLabel>
                        <Input value={vehicle.model} onChange={e => set('model', e.target.value)} placeholder="e.g. F-150" />
                    </div>
                    <div className="md:col-span-1">
                        <FormLabel required>Make Year</FormLabel>
                        <Select value={vehicle.make_year} onChange={e => set('make_year', e.target.value)}>
                            <option value="">--- Select Year ---</option>
                            {years.map(y => <option key={y}>{y}</option>)}
                        </Select>
                    </div>
                    <div className="md:col-span-1">
                        <FormLabel required>VIN Number</FormLabel>
                        <Input value={vehicle.vin} onChange={e => set('vin', e.target.value)} placeholder="17-char VIN" />
                    </div>
                    <div className="md:col-span-1">
                        <FormLabel>Licence Number</FormLabel>
                        <Input value={vehicle.licence_number} onChange={e => set('licence_number', e.target.value)} />
                    </div>
                </div>

                {/* Row 2 */}
                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div>
                        <FormLabel>Color</FormLabel>
                        <Input value={vehicle.color} onChange={e => set('color', e.target.value)} placeholder="e.g. White" />
                    </div>
                    <div>
                        <FormLabel required>Brakes</FormLabel>
                        <Select value={vehicle.brakes} onChange={e => set('brakes', e.target.value)}>
                            <option value="">--- Select ---</option>
                            <option>Working</option>
                            <option>Not Working</option>
                        </Select>
                    </div>
                    <div>
                        <FormLabel required>Running Condition</FormLabel>
                        <Select value={vehicle.running_condition} onChange={e => set('running_condition', e.target.value)}>
                            <option value="">--- Select ---</option>
                            <option>Runs & Drives</option>
                            <option>Runs Only</option>
                            <option>Inoperable</option>
                        </Select>
                    </div>
                    <div>
                        <FormLabel required>Rolls</FormLabel>
                        <Select value={vehicle.rolls} onChange={e => set('rolls', e.target.value)}>
                            <option value="">--- Select ---</option>
                            <option>Yes</option>
                            <option>No</option>
                        </Select>
                    </div>
                </div>

                {/* Row 3 */}
                <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                        <FormLabel required>Powered By</FormLabel>
                        <Select value={vehicle.powered_by} onChange={e => set('powered_by', e.target.value)}>
                            <option value="">--- Select ---</option>
                            <option>Gas</option>
                            <option>Diesel</option>
                            <option>Electric</option>
                            <option>Hybrid</option>
                        </Select>
                    </div>
                    <div>
                        <FormLabel>Additional Vehicle Information</FormLabel>
                        <Input value={vehicle.additional_info} onChange={e => set('additional_info', e.target.value)} placeholder="Any extra notes..." />
                    </div>
                </div>
            </div>
        );
    }

    // ── Address block ─────────────────────────────────────────────

    function AddressBlock({
        title,
        type,
        data,
        setData,
        errors,
    }: {
        title: string;
        type: 'pickup' | 'delivery';
        data: any;
        setData: any;
        errors: any;
    }) {
        return (
            <div className="flex-1 rounded-2xl border border-border bg-card p-6 shadow-sm min-w-0">
                <h2 className="mb-5 text-base font-bold text-foreground">{title}</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <FormLabel required>Contact Name</FormLabel>
                        <Input
                            value={data[type].contact_name}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    contact_name: e.target.value,
                                })
                            }
                        />

                        {errors?.[type]?.contact_name && (
                            <p className="mt-1 text-xs text-red-500">
                                {errors[type].contact_name}
                            </p>
                        )}
                    </div>
                    <div>
                        <FormLabel required>Email</FormLabel>
                        <Input
                            type="email"
                            value={data[type].email}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    email: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel required>Mobile Number (Primary)</FormLabel>
                        <Input
                            value={data[type].phone_primary}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    phone_primary: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel>Mobile Number (Secondary)</FormLabel>
                        <Input
                            value={data[type].phone_secondary}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    phone_secondary: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel required>Zip Code</FormLabel>
                        <Input
                            value={data[type].zip_code}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    zip_code: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel required>State</FormLabel>
                        <Input
                            value={data[type].state}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    state: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel required>City</FormLabel>
                        <Input
                            value={data[type].city}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    city: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div>
                        <FormLabel required>
                            {title === 'Pickup Address' ? 'Pickup' : 'Delivery'} Date &amp; Time
                        </FormLabel>
                        <Input
                            type="datetime-local"
                            value={data[type].scheduled_at}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    scheduled_at: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div className="col-span-2">
                        <FormLabel required>
                            {title === 'Pickup Address' ? 'Pickup' : 'Delivery'} Location
                        </FormLabel>
                        <Input
                            placeholder="Terminal / Door-to-door"
                            value={data[type].location}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    location: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div className="col-span-2">
                        <FormLabel required>Address</FormLabel>
                        <Textarea
                            placeholder="Please enter full address with landmark details..."
                            value={data[type].address}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    address: e.target.value,
                                })
                            }
                        />
                    </div>
                    <div className="col-span-2">
                        <FormLabel>
                            Additional {title === 'Pickup Address' ? 'Pickup' : 'Delivery'} Information
                        </FormLabel>
                        <Textarea
                            value={data[type].additional_info}
                            onChange={(e) =>
                                setData(type, {
                                    ...data[type],
                                    additional_info: e.target.value,
                                })
                            }
                        />
                    </div>
                </div>
            </div>
        );
    }

    // ── Main page ─────────────────────────────────────────────────

    export default function NewBooking({ customers = [] }: Props) {
        const [vehicles, setVehicles] = useState<Vehicle[]>([emptyVehicle()]);
        const [isAuction, setIsAuction] = useState(false);

        // ✅ YEH NAYI LINES ADD KAREIN (File names store karne ke liye)
        const [gatePassFile, setGatePassFile] = useState<string | null>(null);
        const [pickupSlipFile, setPickupSlipFile] = useState<string | null>(null);


        const { data, setData, post, processing, errors } = useForm<{
            customer_id: string;
            payment_mode: string;
            truck_type: string;
            sales_amount: string;
            dispatcher_amount: string;
            is_auction: boolean;
            notes: string;
            order_source: string; // ✅ Added
            vehicles: Vehicle[];
            pickup: Record<string, string>;
            delivery: Record<string, string>;
            auction: Record<string, string>;
        }>({
            customer_id: '',
            payment_mode: '',
            truck_type: '',
            sales_amount: '',
            dispatcher_amount: '',
            is_auction: false,
            notes: '',
            order_source: '', // ✅ Added
            vehicles: [emptyVehicle()],
            pickup: {
                contact_name: '', email: '', phone_primary: '', phone_secondary: '',
                zip_code: '', state: '', city: '', location: '', address: '',
                additional_info: '', scheduled_at: '',
            },
            delivery: {
                contact_name: '', email: '', phone_primary: '', phone_secondary: '',
                zip_code: '', state: '', city: '', location: '', address: '',
                additional_info: '', scheduled_at: '',
            },
            auction: {
                auction_name: '', buyer_name: '', buyer_number: '',
                stock_number: '', gate_pass_number: '', gate_pin: '',
                pickup_slip_number: '', additional_info: '',
            },
        });

        const addVehicle = () => setData('vehicles', [...data.vehicles, emptyVehicle()]);
        const removeVehicle = (i: number) => setData('vehicles', data.vehicles.filter((_, idx) => idx !== i));
        const updateVehicle = (i: number, v: Vehicle) =>
            setData('vehicles', data.vehicles.map((item, idx) => idx === i ? v : item));

        const toggleAuction = (val: boolean) => {
            setIsAuction(val);
            setData('is_auction', val);
        };

        const submit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // ✅ Log the data being sent
        console.log('Submitting data:', data);
        
        post('/sales/orders', {
            onError: (errors) => {
                console.log('Validation errors:', errors);
            },
            onSuccess: () => {
                console.log('Order created successfully!');
            },
            onFinish: () => {
                console.log('Request finished');
            }
        });
    };

        return (
            <>
                <Head title="New Booking" />

                <div className="flex flex-col gap-6 p-6">

                    {/* ── Page header ── */}
                    <div>
                        <p className="mb-0.5 text-xs text-muted-foreground">
                            Home &nbsp;/&nbsp; Booking &nbsp;/&nbsp;
                            <span className="font-medium text-foreground">New</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                            New Booking
                        </h1>
                    </div>

                    <form onSubmit={submit} className="flex flex-col gap-6">

                        {/* ── Section 1: Basic Information ── */}
                        <SectionCard title="Basic Information">
                            <div className="mb-4">
                                <FormLabel required>Customer Name</FormLabel>
                                <select
                                    value={data.customer_id}
                                    onChange={e => setData('customer_id', e.target.value)}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                                >
                                    <option value="">Type customer name...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}{c.phone ? ` — ${c.phone}` : ''}
                                        </option>
                                    ))}
                                </select>
                                {errors.customer_id && <p className="mt-1 text-xs text-red-500">{errors.customer_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                                <div>
                                    <FormLabel required>Payment Mode</FormLabel>
                                    <Select value={data.payment_mode} onChange={e => setData('payment_mode', e.target.value)}>
                                        <option value="">--- Select ---</option>
                                        {['Cash', 'Credit Card', 'Bank Transfer', 'Zelle', 'CashApp', 'Venmo'].map(o => <option key={o}>{o}</option>)}
                                    </Select>
                                    {errors.payment_mode && <p className="mt-1 text-xs text-red-500">{errors.payment_mode}</p>}
                                </div>
                                <div>
                                    <FormLabel required>Truck Type</FormLabel>
                                    <Select value={data.truck_type} onChange={e => setData('truck_type', e.target.value)}>
                                        <option value="">--- Select ---</option>
                                        {['Open Carrier', 'Enclosed Carrier', 'Flatbed', 'Driveaway'].map(o => <option key={o}>{o}</option>)}
                                    </Select>
                                    {errors.truck_type && <p className="mt-1 text-xs text-red-500">{errors.truck_type}</p>}
                                </div>
                                <div>
                                    <FormLabel required>Sales Amount</FormLabel>
                                    <Input type="number" value={data.sales_amount}
                                        onChange={e => setData('sales_amount', e.target.value)}
                                        placeholder="0.00" min="0" step="0.01" />
                                    {errors.sales_amount && <p className="mt-1 text-xs text-red-500">{errors.sales_amount}</p>}
                                </div>
                                <div>
                                    <FormLabel required>Dispatcher Amount</FormLabel>
                                    <Input type="number" value={data.dispatcher_amount}
                                        onChange={e => setData('dispatcher_amount', e.target.value)}
                                        placeholder="0.00" min="0" step="0.01" />
                                    {errors.dispatcher_amount && <p className="mt-1 text-xs text-red-500">{errors.dispatcher_amount}</p>}
                                </div>
                            </div>

                            {/* ✅ Order Source Field - Added here */}
                            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <FormLabel required>Order Source</FormLabel>
                                    <Select 
                                        value={data.order_source} 
                                        onChange={e => setData('order_source', e.target.value)}
                                    >
                                        <option value="">--- Select Source ---</option>
                                        <option value="uship">🚢 UShip Lead</option>
                                        <option value="cold_outreach">📞 Cold Outreach</option>
                                    </Select>
                                    {errors.order_source && <p className="mt-1 text-xs text-red-500">{errors.order_source}</p>}
                                </div>
                                <div>
                                    <FormLabel>Notes</FormLabel>
                                    <Input 
                                        value={data.notes}
                                        onChange={e => setData('notes', e.target.value)}
                                        placeholder="Additional notes about this booking..."
                                    />
                                </div>
                            </div>
                        </SectionCard>

                        {/* ── Section 2: Vehicles ── */}
                        <SectionCard title="Vehicles Information">
                            <div className="flex flex-col gap-4">
                                {data.vehicles.map((v, i) => (
                                    <VehicleBlock
                                        key={i} index={i} total={data.vehicles.length}
                                        vehicle={v}
                                        onChange={updated => updateVehicle(i, updated)}
                                        onRemove={() => removeVehicle(i)}
                                    />
                                ))}
                                <button type="button" onClick={addVehicle}
                                    className="flex items-center gap-2 self-start rounded-xl border-2 border-dashed border-[#00AEEF]/40 px-4 py-2.5 text-sm font-semibold text-[#00AEEF] transition-all hover:border-[#00AEEF] hover:bg-[#00AEEF]/5">
                                    <Plus className="h-4 w-4" /> Add Another Vehicle
                                </button>
                            </div>
                        </SectionCard>

                        {/* ── Section 3: Pickup & Delivery ── */}
                        <div className="flex flex-col gap-6 lg:flex-row">
                            <AddressBlock
                                title="Pickup Address"
                                type="pickup"
                                data={data}
                                setData={setData}
                                errors={errors}
                            />
                            <AddressBlock
                                title="Delivery Address"
                                type="delivery"
                                data={data}
                                setData={setData}
                                errors={errors}
                            />
                        </div>

                        {/* ── Section 4: Auction ── */}
                        <SectionCard title="">
                            <div className="mb-5 flex items-center gap-6">
                                <span className="text-sm font-semibold text-foreground">Vehicle is in auction ?</span>
                                <label className="flex cursor-pointer items-center gap-2">
                                    <input type="radio" name="auction" checked={!isAuction}
                                        onChange={() => toggleAuction(false)} className="h-4 w-4 accent-[#00AEEF]" />
                                    <span className="text-sm font-medium text-foreground">NO</span>
                                </label>
                                <label className="flex cursor-pointer items-center gap-2">
                                    <input type="radio" name="auction" checked={isAuction}
                                        onChange={() => toggleAuction(true)} className="h-4 w-4 accent-[#00AEEF]" />
                                    <span className="text-sm font-medium text-foreground">YES</span>
                                </label>
                            </div>

                            <div className={`transition-all duration-300 overflow-hidden ${isAuction ? 'opacity-100 max-h-[1000px]' : 'opacity-0 max-h-0 pointer-events-none'}`}>
                                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-800 dark:bg-amber-950/20">
                                    <p className="mb-4 text-sm font-bold" style={{ color: '#f59e0b' }}>Please Fill Auction Details</p>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Auction Name"
                                            value={data.auction.auction_name}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    auction_name: e.target.value,
                                                })
                                            }
                                        />
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Buyer Name"
                                            value={data.auction.buyer_name}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    buyer_name: e.target.value,
                                                })
                                            }
                                        />
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Buyer Number"
                                            value={data.auction.buyer_number}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    buyer_number: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Stock / Lot No."
                                            value={data.auction.stock_number}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    stock_number: e.target.value,
                                                })
                                            }
                                        />
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Gate Pass Number"
                                            value={data.auction.gate_pass_number}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    gate_pass_number: e.target.value,
                                                })
                                            }
                                        />
                                        <Input
                                            disabled={!isAuction}
                                            placeholder="Gate PIN"
                                            value={data.auction.gate_pin}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    gate_pin: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <Input
            disabled={!isAuction}
            placeholder="Pickup Slip Number"
            value={data.auction.pickup_slip_number}
            onChange={(e) =>
                setData('auction', {
                    ...data.auction,
                    pickup_slip_number: e.target.value,
                })
            }
        />
                                        {/* ✅ CORRECTED GATE PASS INPUT */}
        <div>
            <FormLabel>Gate Pass</FormLabel>
            <div className={`flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm ${!isAuction ? 'opacity-50' : ''}`}>
                {/* Label wraps the input to trigger it on click */}
                <label className="cursor-pointer rounded-md border border-border bg-muted px-3 py-1 text-xs font-medium hover:bg-accent">
                    Choose File
                    <input 
                        type="file" 
                        className="hidden" 
                        disabled={!isAuction}
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            setGatePassFile(file ? file.name : null);
                        }} 
                    />
                </label>
                {/* ✅ Show selected file name here */}
                <span className="text-muted-foreground text-xs truncate max-w-[150px]">
                    {gatePassFile || 'No file chosen'}
                </span>
            </div>
        </div>

        {/* ✅ CORRECTED PICKUP SLIP INPUT */}
        <div>
            <FormLabel>Pickup Slip</FormLabel>
            <div className={`flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm ${!isAuction ? 'opacity-50' : ''}`}>
                <label className="cursor-pointer rounded-md border border-border bg-muted px-3 py-1 text-xs font-medium hover:bg-accent">
                    Choose File
                    <input 
                        type="file" 
                        className="hidden" 
                        disabled={!isAuction}
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            setPickupSlipFile(file ? file.name : null);
                        }} 
                    />
                </label>
                <span className="text-muted-foreground text-xs truncate max-w-[150px]">
                    {pickupSlipFile || 'No file chosen'}
                </span>
            </div>
        </div>
    </div>
                                    </div>
                                    <div className="mt-4">
                                        <FormLabel>Additional Auction Information</FormLabel>
                                        <Textarea
                                            disabled={!isAuction}
                                            value={data.auction.additional_info}
                                            onChange={(e) =>
                                                setData('auction', {
                                                    ...data.auction,
                                                    additional_info: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                </div>
                        </SectionCard>

                        {/* ── Submit ── */}
                        <div className="flex items-center justify-end gap-3 pb-6">
                            <Link href="/sales/orders"
                                className="rounded-xl border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing}
                                className="rounded-xl px-8 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90 active:scale-95 disabled:opacity-60"
                                style={{ background: '#00AEEF' }}>
                                {processing ? 'Saving...' : 'Save Booking'}
                            </button>
                        </div>

                    </form>
                </div>
            </>
        );
    }