import { Head, router, useForm } from '@inertiajs/react';
import {
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
    ChevronsUpDown, Filter, Plus, Search, X, Loader2,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Payment = {
    id: number;
    payment_ref: string;
    order_id: number;
    customer_id: number;
    amount: string;
    payment_type: string;
    payment_method: string;
    transaction_id: string | null;
    payment_date: string | null;
    notes: string | null;
    received_by: number;
    status: string;
    created_at: string;
    updated_at: string;
    order?: { reference: string } | null;
    customer?: { name: string } | null;
    receivedBy?: { name: string } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
};

type Props = {
    payments: Paginated<Payment>;
    filters: Record<string, string>;
    totalCount: number;
    orders: any[];
    customers?: any[];
    flash?: {
        success?: string;
        error?: string;
    };
};

const statusStyle: Record<string, { bg: string; color: string }> = {
    Pending: { bg: '#fefce8', color: '#ca8a04' },
    Completed: { bg: '#f0fdf4', color: '#16a34a' },
    Failed: { bg: '#fef2f2', color: '#dc2626' },
    Refunded: { bg: '#fefce8', color: '#ca8a04' },
};

function FilterSelect({ label, options, value, onChange }: { 
    label: string; 
    options: string[]; 
    value?: string;
    onChange?: (v: string) => void;
}) {
    return (
        <div className="flex flex-col gap-1 min-w-[160px]">
            <label className="text-xs font-medium text-muted-foreground">{label}</label>
            <div className="relative">
                <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <select 
                    value={value || ''}
                    onChange={e => onChange && onChange(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                >
                    <option value="">-- Select All --</option>
                    {options.map(o => <option key={o}>{o}</option>)}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}

function ColH({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

function AddPaymentModal({ 
    isOpen, 
    onClose, 
    onSuccess,
    orders = [],
    customers = []
}: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    orders?: any[];
    customers?: any[];
}) {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    
    const { data, setData, post, processing, errors, clearErrors, reset } = useForm({
        order_id: '',
        customer_id: '',
        amount: '',
        payment_type: 'Full Payment',
        payment_method: 'Cash',
        transaction_id: '',
        payment_date: '',
        notes: '',
        status: 'Completed',
    });

    useEffect(() => {
        if (!isOpen) {
            reset();
            clearErrors();
            setErrorMessage(null);
        }
    }, [isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        clearErrors();
        setErrorMessage(null);

        // Validate required fields
        if (!data.order_id) {
            setErrorMessage('Please select an order.');
            return;
        }
        if (!data.customer_id) {
            setErrorMessage('Please select a customer.');
            return;
        }
        if (!data.amount || parseFloat(data.amount) <= 0) {
            setErrorMessage('Please enter a valid amount.');
            return;
        }
        if (!data.payment_date) {
            setErrorMessage('Please select a payment date.');
            return;
        }

        post('/sales/payments', {
            data: {
                order_id: data.order_id,
                customer_id: data.customer_id,
                amount: data.amount,
                payment_type: data.payment_type,
                payment_method: data.payment_method,
                transaction_id: data.transaction_id || '',
                payment_date: data.payment_date,
                notes: data.notes || '',
                status: data.status,
            },
            onSuccess: () => {
                onSuccess();
                onClose();
                reset();
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
                const errorMessages = Object.values(errors).join('\n');
                setErrorMessage(errorMessages);
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-black p-6 shadow-2xl border border-gray-800">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Add New Payment</h2>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1.5 hover:bg-gray-800 transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-400 hover:text-white" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMessage && (
                        <div className="rounded-lg bg-red-900/30 border border-red-700 p-3 text-sm text-red-400">
                            {errorMessage}
                        </div>
                    )}

                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-lg bg-red-900/30 border border-red-700 p-3 text-sm text-red-400">
                            {Object.values(errors).join('\n')}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Order */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Order <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="order_id"
                                value={data.order_id}
                                onChange={(e) => setData('order_id', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Select Order</option>
                                {orders && orders.length > 0 ? (
                                    orders.map((order) => (
                                        <option key={order.id} value={order.id}>
                                            {order.reference} {order.customer ? `- ${order.customer.name}` : ''}
                                        </option>
                                    ))
                                ) : (
                                    <option value="" disabled>No orders available</option>
                                )}
                            </select>
                            {errors.order_id && (
                                <p className="text-xs text-red-400">{errors.order_id}</p>
                            )}
                        </div>

                        {/* Customer */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Customer <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="customer_id"
                                value={data.customer_id}
                                onChange={(e) => setData('customer_id', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Select Customer</option>
                                {customers && customers.length > 0 ? (
                                    customers.map((customer) => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.name} {customer.phone ? `(${customer.phone})` : ''}
                                        </option>
                                    ))
                                ) : (
                                    <option value="" disabled>No customers available</option>
                                )}
                            </select>
                            {errors.customer_id && (
                                <p className="text-xs text-red-400">{errors.customer_id}</p>
                            )}
                        </div>

                        {/* Amount */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Amount ($) <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="number"
                                name="amount"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                                step="0.01"
                                min="0.01"
                                required
                            />
                            {errors.amount && (
                                <p className="text-xs text-red-400">{errors.amount}</p>
                            )}
                        </div>

                        {/* Payment Date */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Payment Date <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="date"
                                name="payment_date"
                                value={data.payment_date}
                                onChange={(e) => setData('payment_date', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                            {errors.payment_date && (
                                <p className="text-xs text-red-400">{errors.payment_date}</p>
                            )}
                        </div>

                        {/* Payment Type */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Payment Type <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="payment_type"
                                value={data.payment_type}
                                onChange={(e) => setData('payment_type', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="Deposit">Deposit</option>
                                <option value="Balance">Balance</option>
                                <option value="Full Payment">Full Payment</option>
                                <option value="Refund">Refund</option>
                            </select>
                            {errors.payment_type && (
                                <p className="text-xs text-red-400">{errors.payment_type}</p>
                            )}
                        </div>

                        {/* Payment Method */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Payment Method <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="payment_method"
                                value={data.payment_method}
                                onChange={(e) => setData('payment_method', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="Zelle">Zelle</option>
                                <option value="Cash App">Cash App</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="ACH">ACH</option>
                                <option value="Cash">Cash</option>
                                <option value="Check">Check</option>
                                <option value="Wire Transfer">Wire Transfer</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.payment_method && (
                                <p className="text-xs text-red-400">{errors.payment_method}</p>
                            )}
                        </div>

                        {/* Transaction ID */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Transaction ID
                            </label>
                            <input
                                type="text"
                                name="transaction_id"
                                value={data.transaction_id}
                                onChange={(e) => setData('transaction_id', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter transaction ID"
                            />
                            {errors.transaction_id && (
                                <p className="text-xs text-red-400">{errors.transaction_id}</p>
                            )}
                        </div>

                        {/* Status */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Status <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="Pending">Pending</option>
                                <option value="Completed">Completed</option>
                                <option value="Failed">Failed</option>
                                <option value="Refunded">Refunded</option>
                            </select>
                            {errors.status && (
                                <p className="text-xs text-red-400">{errors.status}</p>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-300">
                            Notes
                        </label>
                        <textarea
                            name="notes"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Add any additional notes..."
                            rows={3}
                        />
                        {errors.notes && (
                            <p className="text-xs text-red-400">{errors.notes}</p>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-70 transition-colors shadow-lg shadow-blue-600/20"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                'Add Payment'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Payments({
    payments,
    filters,
    totalCount,
    orders = [],
    customers = [],
    flash
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method ?? '');
    const [paymentType, setPaymentType] = useState(filters.payment_type ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (flash?.success) {
            setSuccessMessage(flash.success);
            setShowSuccess(true);
            const timer = setTimeout(() => {
                setShowSuccess(false);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [flash]);

    const go = (params: object) => {
        router.get('/sales/payments', {
            search,
            per_page: perPage,
            payment_method: paymentMethod,
            payment_type: paymentType,
            status: statusFilter,
            ...params
        }, { preserveState: true, replace: true });
    };

    const handlePaymentAdded = () => {
        router.reload({ only: ['payments', 'totalCount'] });
    };

    const clearFilters = () => {
        setSearch('');
        setPaymentMethod('');
        setPaymentType('');
        setStatusFilter('');
        setPerPage(10);
        go({ search: '', payment_method: '', payment_type: '', status: '', per_page: 10, page: 1 });
    };

    return (
        <>
            <Head title="Payments" />
            <div className="flex flex-col gap-5 p-6">

                {/* Success Message Toast */}
                {showSuccess && (
                    <div className="fixed top-4 right-4 z-50 animate-slide-in">
                        <div className="flex items-center gap-3 rounded-lg bg-green-600 px-6 py-4 text-white shadow-lg">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="font-medium">{successMessage}</span>
                            <button 
                                onClick={() => setShowSuccess(false)}
                                className="ml-4 text-white hover:text-gray-200 transition-colors"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                            Home / Accounts / <span className="font-medium text-foreground">Payments</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Payments</h1>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> Add Payment
                    </button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <FilterSelect 
                        label="Payment Type" 
                        options={['Deposit', 'Balance', 'Full Payment', 'Refund']}
                        value={paymentType}
                        onChange={(v) => { setPaymentType(v); go({ payment_type: v, page: 1 }); }}
                    />
                    <FilterSelect 
                        label="Payment Method" 
                        options={['Zelle', 'Cash App', 'Credit Card', 'ACH', 'Cash', 'Check', 'Wire Transfer', 'Other']}
                        value={paymentMethod}
                        onChange={(v) => { setPaymentMethod(v); go({ payment_method: v, page: 1 }); }}
                    />
                    <FilterSelect 
                        label="Status" 
                        options={['Pending', 'Completed', 'Failed', 'Refunded']}
                        value={statusFilter}
                        onChange={(v) => { setStatusFilter(v); go({ status: v, page: 1 }); }}
                    />
                    <button 
                        onClick={clearFilters}
                        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-end"
                    >
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <select
                                value={perPage}
                                onChange={e => { const v = Number(e.target.value); setPerPage(v); go({ per_page: v, page: 1 }); }}
                                className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none"
                            >
                                {[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}
                            </select>
                            <span>entries per page</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Search:</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && go({ search, page: 1 })}
                                    placeholder="Search by ref, customer..."
                                    className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 w-52"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/40">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">#</th>
                                    <ColH label="Payment Ref" />
                                    <ColH label="Order Ref" />
                                    <ColH label="Customer" />
                                    <ColH label="Amount" />
                                    <ColH label="Payment Type" />
                                    <ColH label="Payment Method" />
                                    <ColH label="Transaction ID" />
                                    <ColH label="Payment Date" />
                                    <ColH label="Status" />
                                    <ColH label="Received By" />
                                </tr>
                            </thead>
                            <tbody>
                                {payments.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={11} className="py-12 text-center text-sm text-muted-foreground">
                                            No matching records found
                                        </td>
                                    </tr>
                                ) : (
                                    payments.data.map((p, idx) => {
                                        const status = p.status || 'Pending';
                                        const vs = statusStyle[status] ?? { bg: '#f1f5f9', color: '#64748b' };
                                        
                                        return (
                                            <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {payments.from + idx}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold" style={{ color: '#00AEEF' }}>
                                                    {p.payment_ref}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-foreground whitespace-nowrap">
                                                    {p.order?.reference ?? '–'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-medium text-foreground whitespace-nowrap">
                                                    {p.customer?.name ?? '–'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-semibold text-foreground">
                                                    ${p.amount}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {p.payment_type}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {p.payment_method}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {p.transaction_id ?? '–'}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                    {p.payment_date ?? '–'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span 
                                                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
                                                        style={{ backgroundColor: vs.bg, color: vs.color }}
                                                    >
                                                        <span 
                                                            className="h-1.5 w-1.5 rounded-full" 
                                                            style={{ backgroundColor: vs.color }} 
                                                        />
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                    {p.receivedBy?.name ?? '–'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{payments.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{payments.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{payments.total}</span> entries
                            {totalCount > payments.total && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { Icon: ChevronsLeft, page: 1, disabled: payments.current_page === 1 },
                                { Icon: ChevronLeft, page: payments.current_page - 1, disabled: payments.current_page === 1 },
                                { Icon: ChevronRight, page: payments.current_page + 1, disabled: payments.current_page === payments.last_page },
                                { Icon: ChevronsRight, page: payments.last_page, disabled: payments.current_page === payments.last_page },
                            ].map(({ Icon, page, disabled }, i) => (
                                <button
                                    key={i}
                                    disabled={disabled}
                                    onClick={() => go({ page })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Payment Modal */}
            <AddPaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handlePaymentAdded}
                orders={orders}
                customers={customers}
            />
        </>
    );
}