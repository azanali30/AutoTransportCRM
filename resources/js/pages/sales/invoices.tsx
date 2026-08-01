import { Head, Link, router, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import {
    Receipt,
    Search,
    Plus,
    Eye,
    Edit,
    Trash2,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUpDown,
    Filter,
    X,
    DollarSign,
    Calendar,
    User,
    CheckCircle,
    Clock,
    AlertCircle,
    FileText,
    Save,
    ChevronDown,
    Tag,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type Invoice = {
    id: number;
    invoice_no: string;
    booking_id: number;
    customer_id: number;
    amount: string;
    tax: string;
    discount: string;
    total_amount: string;
    invoice_date: string | null;
    due_date: string | null;
    payment_method: string | null;
    payment_link: string | null;
    status: string;
    invoice_type: string | null;
    notes: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
    booking?: { reference: string } | null;
    customer?: { name: string; email: string; phone: string } | null;
    createdBy?: { name: string } | null;
};

type Props = {
    invoices: {
        data: Invoice[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    filters: Record<string, string>;
    totalCount: number;
    orders: any[];
    customers: any[];
    flash?: {
        success?: string;
        error?: string;
    };
};

const statusStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'Draft': { bg: '#f1f5f9', color: '#64748b', icon: FileText, label: 'Draft' },
    'Sent': { bg: '#eff6ff', color: '#3b82f6', icon: Clock, label: 'Sent' },
    'Pending': { bg: '#fef3c7', color: '#d97706', icon: AlertCircle, label: 'Pending' },
    'Partially Paid': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Partially Paid' },
    'Paid': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Paid' },
    'Overdue': { bg: '#fee2e2', color: '#dc2626', icon: AlertCircle, label: 'Overdue' },
    'Cancelled': { bg: '#f1f5f9', color: '#64748b', icon: X, label: 'Cancelled' },
};

// ✅ Invoice Type Styles
const invoiceTypeStyles: Record<string, { bg: string; color: string; icon: any; label: string }> = {
    'initial_deposit': { bg: '#eff6ff', color: '#3b82f6', icon: DollarSign, label: 'Initial Deposit' },
    'spot_reservation': { bg: '#fef3c7', color: '#d97706', icon: Clock, label: 'Spot Reservation' },
    'full_payment': { bg: '#d1fae5', color: '#059669', icon: CheckCircle, label: 'Full Payment' },
    'partial_payment': { bg: '#fefce8', color: '#ca8a04', icon: AlertCircle, label: 'Partial Payment' },
    'balance_payment': { bg: '#dbeafe', color: '#2563eb', icon: DollarSign, label: 'Balance Payment' },
    'deposit_balance': { bg: '#fdf4ff', color: '#a855f7', icon: Receipt, label: 'Deposit + Balance' },
};

function InvoiceTypeBadge({ type }: { type: string | null }) {
    if (!type) return null;
    const style = invoiceTypeStyles[type] || { bg: '#f1f5f9', color: '#64748b', icon: Tag, label: type };
    const Icon = style.icon;
    
    return (
        <span 
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-2.5 w-2.5" />
            {style.label}
        </span>
    );
}

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['Draft'];
    const Icon = style.icon;
    
    return (
        <span 
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

function ColHeader({ label }: { label: string }) {
    return (
        <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="flex items-center gap-1 cursor-pointer select-none hover:text-foreground">
                {label} <ChevronsUpDown className="h-3 w-3 opacity-50" />
            </div>
        </th>
    );
}

// ── Status Dropdown Component ─────────────────────────────────
function StatusDropdown({ currentStatus, invoiceId, onStatusChange }: {
    currentStatus: string;
    invoiceId: number;
    onStatusChange: (id: number, newStatus: string) => void;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(currentStatus);

    const statusOptions = [
        'Draft',
        'Sent',
        'Pending',
        'Partially Paid',
        'Paid',
        'Overdue',
        'Cancelled'
    ];

    const handleStatusChange = (newStatus: string) => {
        if (newStatus === currentStatus) {
            setIsOpen(false);
            return;
        }

        setIsUpdating(true);
        router.put(`/sales/invoices/${invoiceId}/status`, {
            status: newStatus
        }, {
            onSuccess: () => {
                setIsUpdating(false);
                setIsOpen(false);
                setSelectedStatus(newStatus);
                onStatusChange(invoiceId, newStatus);
            },
            onError: () => {
                setIsUpdating(false);
                alert('Failed to update status. Please try again.');
            }
        });
    };

    const getStatusColor = (status: string) => {
        const style = statusStyles[status] || statusStyles['Draft'];
        return style.color;
    };

    const getStatusBg = (status: string) => {
        const style = statusStyles[status] || statusStyles['Draft'];
        return style.bg;
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all hover:opacity-80 disabled:opacity-50"
                style={{ 
                    backgroundColor: getStatusBg(currentStatus),
                    color: getStatusColor(currentStatus)
                }}
            >
                {isUpdating ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                    statusStyles[currentStatus]?.label || currentStatus
                )}
                <ChevronDown className="h-3 w-3" />
            </button>

            {isOpen && (
                <>
                    <div 
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute left-0 mt-1 z-50 min-w-[140px] rounded-lg border border-gray-700 bg-black shadow-lg py-1">
                        {statusOptions.map((status) => {
                            const style = statusStyles[status] || statusStyles['Draft'];
                            const isActive = status === currentStatus;
                            
                            return (
                                <button
                                    key={status}
                                    onClick={() => handleStatusChange(status)}
                                    className={`flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors ${
                                        isActive 
                                            ? 'bg-[#00AEEF]/10 text-[#00AEEF]' 
                                            : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                    }`}
                                >
                                    <span 
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: style.color }}
                                    />
                                    {style.label}
                                    {isActive && (
                                        <CheckCircle className="h-3 w-3 ml-auto text-[#00AEEF]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

// ── Add Invoice Modal Component ─────────────────────────────
function AddInvoiceModal({ isOpen, onClose, onSuccess, orders = [], customers = [] }: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    orders: any[];
    customers: any[];
}) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        booking_id: '',
        customer_id: '',
        amount: '',
        tax: '0.00',
        discount: '0.00',
        total_amount: '0.00',
        invoice_date: '',
        due_date: '',
        payment_method: '',
        payment_link: '',
        status: 'Draft',
        invoice_type: '',
        notes: '',
    });

    const invoiceTypes = [
        { value: 'initial_deposit', label: 'Initial Deposit', description: 'First payment to secure booking' },
        { value: 'spot_reservation', label: 'Spot Reservation', description: 'Reserve a spot for shipment' },
        { value: 'full_payment', label: 'Full Payment', description: 'Complete payment for the service' },
        { value: 'partial_payment', label: 'Partial Payment', description: 'Partial payment towards total' },
        { value: 'balance_payment', label: 'Balance Payment', description: 'Remaining balance payment' },
        { value: 'deposit_balance', label: 'Deposit + Balance', description: 'Combined deposit and balance' },
    ];

    useEffect(() => {
        const amount = parseFloat(data.amount) || 0;
        const tax = parseFloat(data.tax) || 0;
        const discount = parseFloat(data.discount) || 0;
        const total = amount + tax - discount;
        setData('total_amount', total.toFixed(2));
    }, [data.amount, data.tax, data.discount]);

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            setData({
                booking_id: '',
                customer_id: '',
                amount: '',
                tax: '0.00',
                discount: '0.00',
                total_amount: '0.00',
                invoice_date: '',
                due_date: '',
                payment_method: '',
                payment_link: '',
                status: 'Draft',
                invoice_type: '',
                notes: '',
            });
        }
    }, [isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.invoice_type) {
            alert('Please select an invoice type.');
            return;
        }
        post('/sales/invoices', {
            onSuccess: () => {
                onSuccess();
                onClose();
                reset();
            },
            onError: (error) => {
                console.error('Error creating invoice:', error);
            }
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-black p-6 shadow-2xl border border-gray-800">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Receipt className="h-5 w-5 text-[#00AEEF]" />
                        Add New Invoice
                    </h2>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1.5 hover:bg-gray-800 transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-400 hover:text-white" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {errors && Object.keys(errors).length > 0 && (
                        <div className="rounded-lg bg-red-900/30 border border-red-700 p-3 text-sm text-red-400">
                            {Object.values(errors).join('\n')}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Order / Booking */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Order <span className="text-red-400">*</span>
                            </label>
                            <select
                                name="booking_id"
                                value={data.booking_id}
                                onChange={(e) => setData('booking_id', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Select Order</option>
                                {orders.map((order) => (
                                    <option key={order.id} value={order.id}>
                                        {order.reference} - {order.customer?.name || 'N/A'}
                                    </option>
                                ))}
                            </select>
                            {errors.booking_id && (
                                <p className="text-xs text-red-400">{errors.booking_id}</p>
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
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name} {customer.phone ? `(${customer.phone})` : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.customer_id && (
                                <p className="text-xs text-red-400">{errors.customer_id}</p>
                            )}
                        </div>

                        {/* Invoice Type */}
                        <div className="md:col-span-2">
                            <label className="text-sm font-medium text-gray-300">
                                Invoice Type <span className="text-red-400">*</span>
                            </label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                <select
                                    name="invoice_type"
                                    value={data.invoice_type}
                                    onChange={(e) => setData('invoice_type', e.target.value)}
                                    className="w-full rounded-lg border border-gray-700 bg-gray-900 pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                                    required
                                >
                                    <option value="">Select Invoice Type...</option>
                                    {invoiceTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label} - {type.description}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                            </div>
                            {errors.invoice_type && (
                                <p className="text-xs text-red-400">{errors.invoice_type}</p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                                Select the type of invoice based on payment stage
                            </p>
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
                                min="0"
                                required
                            />
                            {errors.amount && (
                                <p className="text-xs text-red-400">{errors.amount}</p>
                            )}
                        </div>

                        {/* Tax */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Tax ($)
                            </label>
                            <input
                                type="number"
                                name="tax"
                                value={data.tax}
                                onChange={(e) => setData('tax', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                                step="0.01"
                                min="0"
                            />
                            {errors.tax && (
                                <p className="text-xs text-red-400">{errors.tax}</p>
                            )}
                        </div>

                        {/* Discount */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Discount ($)
                            </label>
                            <input
                                type="number"
                                name="discount"
                                value={data.discount}
                                onChange={(e) => setData('discount', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                                step="0.01"
                                min="0"
                            />
                            {errors.discount && (
                                <p className="text-xs text-red-400">{errors.discount}</p>
                            )}
                        </div>

                        {/* Total Amount */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Total Amount ($)
                            </label>
                            <input
                                type="text"
                                name="total_amount"
                                value={data.total_amount}
                                className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white cursor-not-allowed"
                                disabled
                            />
                            {errors.total_amount && (
                                <p className="text-xs text-red-400">{errors.total_amount}</p>
                            )}
                            <p className="text-xs text-gray-500">Auto-calculated from Amount + Tax - Discount</p>
                        </div>

                        {/* Invoice Date */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Invoice Date <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="date"
                                name="invoice_date"
                                value={data.invoice_date}
                                onChange={(e) => setData('invoice_date', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                            {errors.invoice_date && (
                                <p className="text-xs text-red-400">{errors.invoice_date}</p>
                            )}
                        </div>

                        {/* Due Date */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Due Date
                            </label>
                            <input
                                type="date"
                                name="due_date"
                                value={data.due_date}
                                onChange={(e) => setData('due_date', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            {errors.due_date && (
                                <p className="text-xs text-red-400">{errors.due_date}</p>
                            )}
                        </div>

                        {/* Payment Method */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-300">
                                Payment Method
                            </label>
                            <select
                                name="payment_method"
                                value={data.payment_method}
                                onChange={(e) => setData('payment_method', e.target.value)}
                                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">Select Method</option>
                                <option value="Zelle">Zelle</option>
                                <option value="Venmo">Venmo</option>
                                <option value="Stripe">Stripe</option>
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
                                {Object.keys(statusStyles).map((status) => (
                                    <option key={status} value={status}>{statusStyles[status].label}</option>
                                ))}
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
                            disabled={processing || !data.invoice_type}
                            className="flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-600/20"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                'Add Invoice'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── NEW: Delete Confirmation Modal ────────────────────────────
function DeleteConfirmationModal({ 
    isOpen, 
    onClose, 
    onConfirm, 
    invoiceNo, 
    isDeleting 
}: { 
    isOpen: boolean; 
    onClose: () => void; 
    onConfirm: () => void; 
    invoiceNo: string; 
    isDeleting: boolean;
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-black p-6 shadow-2xl border border-gray-800">
                <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-900/20 border border-red-800">
                        <AlertCircle className="h-6 w-6 text-red-500" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white">Delete Invoice</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            Are you sure you want to delete invoice <span className="font-medium text-white">{invoiceNo}</span>? 
                            This action cannot be undone and will remove all associated data.
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isDeleting}
                        className="rounded-lg px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition-colors shadow-lg shadow-red-600/20"
                    >
                        {isDeleting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            'Delete Invoice'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Invoices({ invoices, filters, totalCount, orders, customers, flash }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    
    // ── NEW: Delete State ─────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; invoiceNo: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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

    const applyFilter = (params: object) => {
        router.get('/sales/invoices', { 
            search, 
            per_page: perPage, 
            status: statusFilter,
            ...params 
        }, {
            preserveState: true, 
            replace: true,
        });
    };

    // ── NEW: Delete Handlers ──────────────────────────────────
    const confirmDelete = (id: number, invoiceNo: string) => {
        setDeleteTarget({ id, invoiceNo });
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        
        setIsDeleting(true);
        router.delete(`/sales/invoices/${deleteTarget.id}`, {
            onSuccess: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
                // Note: If your backend returns a flash success, the useEffect above will catch it.
            },
            onError: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
                alert('Failed to delete invoice. Please try again.');
            }
        });
    };

    const handleInvoiceAdded = () => {
        router.reload({ only: ['invoices', 'totalCount'] });
    };

    const handleStatusChange = (id: number, newStatus: string) => {
        router.reload({ only: ['invoices', 'totalCount'] });
    };

    return (
        <>
            <Head title="Invoices" />
            <div className="flex flex-col gap-5 p-6">

                {/* Success Message Toast */}
                {showSuccess && (
                    <div className="fixed top-4 right-4 z-50 animate-slide-in">
                        <div className="flex items-center gap-3 rounded-lg bg-green-600 px-6 py-4 text-white shadow-lg">
                            <CheckCircle className="h-5 w-5" />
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
                            Home / Accounts / <span className="font-medium text-foreground">Invoices</span>
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                            <Receipt className="h-6 w-6 text-[#00AEEF]" />
                            Invoices
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all invoices {totalCount > 0 && `(${totalCount} total)`}
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                        style={{ background: '#00AEEF' }}
                    >
                        <Plus className="h-4 w-4" /> Add Invoice
                    </button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <div className="flex flex-col gap-1 min-w-[140px]">
                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                        <div className="relative">
                            <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value); 
                                    applyFilter({ status: e.target.value, page: 1 }); 
                                }}
                                className="w-full appearance-none rounded-lg border border-border bg-background pl-8 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40"
                            >
                                <option value="">All Status</option>
                                {Object.keys(statusStyles).map(s => (
                                    <option key={s} value={s}>{statusStyles[s].label}</option>
                                ))}
                            </select>
                            <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            setStatusFilter('');
                            setSearch('');
                            applyFilter({ status: '', search: '', page: 1 });
                        }}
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
                                onChange={e => {
                                    const v = Number(e.target.value); 
                                    setPerPage(v); 
                                    applyFilter({ per_page: v, page: 1 }); 
                                }}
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
                                    onKeyDown={e => e.key === 'Enter' && applyFilter({ search, page: 1 })}
                                    placeholder="Search invoices..."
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
                                    <ColHeader label="Invoice No" />
                                    <ColHeader label="Booking Ref" />
                                    <ColHeader label="Customer" />
                                    <ColHeader label="Invoice Type" />
                                    <ColHeader label="Amount" />
                                    <ColHeader label="Tax" />
                                    <ColHeader label="Total" />
                                    <ColHeader label="Invoice Date" />
                                    <ColHeader label="Due Date" />
                                    <ColHeader label="Status" />
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={13} className="py-12 text-center text-sm text-muted-foreground">
                                            <div className="flex flex-col items-center gap-3">
                                                <Receipt className="h-16 w-16 text-muted-foreground/30" />
                                                <p className="text-lg font-medium">No invoices found</p>
                                                <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    invoices.data.map((inv, idx) => (
                                        <tr key={inv.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                {invoices.from + idx}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-semibold" style={{ color: '#00AEEF' }}>
                                                {inv.invoice_no}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-foreground">
                                                {inv.booking?.reference ?? '–'}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-medium text-foreground">
                                                {inv.customer?.name ?? '–'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <InvoiceTypeBadge type={inv.invoice_type} />
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                ${inv.amount}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                ${inv.tax}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm font-semibold text-foreground">
                                                ${inv.total_amount}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                {inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString() : '–'}
                                            </td>
                                            <td className="px-4 py-3.5 text-sm text-muted-foreground whitespace-nowrap">
                                                {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : '–'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusDropdown 
                                                    currentStatus={inv.status}
                                                    invoiceId={inv.id}
                                                    onStatusChange={handleStatusChange}
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Link
                                                        href={`/sales/invoices/${inv.id}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                        title="View"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-border px-5 py-3.5 flex-wrap gap-3">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{invoices.from ?? 0}</span> to{' '}
                            <span className="font-medium text-foreground">{invoices.to ?? 0}</span> of{' '}
                            <span className="font-medium text-foreground">{invoices.total}</span> entries
                            {totalCount > invoices.total && (
                                <span> (filtered from {totalCount} total entries)</span>
                            )}
                        </p>
                        <div className="flex items-center gap-1">
                            {[
                                { icon: ChevronsLeft, page: 1, disabled: invoices.current_page === 1 },
                                { icon: ChevronLeft, page: invoices.current_page - 1, disabled: invoices.current_page === 1 },
                                { icon: ChevronRight, page: invoices.current_page + 1, disabled: invoices.current_page === invoices.last_page },
                                { icon: ChevronsRight, page: invoices.last_page, disabled: invoices.current_page === invoices.last_page },
                            ].map(({ icon: Icon, page, disabled }, i) => (
                                <button
                                    key={i}
                                    disabled={disabled}
                                    onClick={() => applyFilter({ page })}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Invoice Modal */}
            <AddInvoiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleInvoiceAdded}
                orders={orders}
                customers={customers}
            />

            {/* ── NEW: Delete Confirmation Modal ────────────────── */}
            <DeleteConfirmationModal
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                invoiceNo={deleteTarget?.invoiceNo || ''}
                isDeleting={isDeleting}
            />
        </>
    );
}