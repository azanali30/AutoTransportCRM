import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Save,
    X,
    Calendar,
    User,
    Building2,
    CreditCard,
    DollarSign,
    FileText,
    Hash,
    Receipt,
    Banknote,
    AlertCircle,
    CheckCircle,
    Clock,
    Trash2,
    Edit,
    Eye,
    Mail,
    Printer,
    Download,
    Plus,
    Minus,
    Loader2,
} from 'lucide-react';

type Customer = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
};

type Booking = {
    id: number;
    reference: string;
    customer: Customer | null;
};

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
    notes: string | null;
    created_at: string;
    updated_at: string;
    booking: Booking | null;
    customer: Customer | null;
};

type Props = {
    invoice: Invoice;
    orders: Booking[];
    customers: Customer[];
    statuses: Record<string, string>;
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

function StatusBadge({ status }: { status: string }) {
    const style = statusStyles[status] || statusStyles['Draft'];
    const Icon = style.icon;
    
    return (
        <span 
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            <Icon className="h-3 w-3" />
            {style.label}
        </span>
    );
}

function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <label className="mb-1.5 block text-sm font-medium text-gray-300">
            {children}
            {required && <span className="ml-0.5 text-red-400">*</span>}
        </label>
    );
}

function Input({ className = '', error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    return (
        <div>
            <input
                {...props}
                value={props.value ?? ''}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function Select({ children, className = '', error, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
    return (
        <div>
            <select
                {...props}
                value={props.value ?? ''}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            >
                {children}
            </select>
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function Textarea({ className = '', error, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
    return (
        <div>
            <textarea
                {...props}
                value={props.value ?? ''}
                rows={3}
                className={`w-full rounded-lg border ${error ? 'border-red-500' : 'border-gray-700'} bg-black px-3 py-2 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 resize-y disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    );
}

function SectionCard({ title, icon: Icon, children, className = '' }: {
    title: string;
    icon?: any;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-2xl border border-gray-800 bg-black shadow-sm overflow-hidden ${className}`}>
            <div className="border-b border-gray-800 px-6 py-4">
                <h2 className="flex items-center gap-2.5 text-base font-bold text-gray-200">
                    {Icon && <Icon className="h-5 w-5 text-[#00AEEF]" />}
                    {title}
                </h2>
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    );
}

export default function EditInvoice({ invoice, orders, customers, statuses }: Props) {
    const [isDeleting, setIsDeleting] = useState(false);

    const { data, setData, put, processing, errors, clearErrors } = useForm({
        booking_id: invoice.booking_id || '',
        customer_id: invoice.customer_id || '',
        amount: invoice.amount || '',
        tax: invoice.tax || '0.00',
        discount: invoice.discount || '0.00',
        total_amount: invoice.total_amount || '0.00',
        invoice_date: invoice.invoice_date || '',
        due_date: invoice.due_date || '',
        payment_method: invoice.payment_method || '',
        payment_link: invoice.payment_link || '',
        status: invoice.status || 'Draft',
        notes: invoice.notes || '',
    });

    // Auto-calculate total amount
    useEffect(() => {
        const amount = parseFloat(data.amount) || 0;
        const tax = parseFloat(data.tax) || 0;
        const discount = parseFloat(data.discount) || 0;
        const total = amount + tax - discount;
        setData('total_amount', total.toFixed(2));
    }, [data.amount, data.tax, data.discount]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        clearErrors();
        
        put(`/sales/invoices/${invoice.id}`, {
            onSuccess: () => {
                router.visit('/sales/invoices');
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
            },
        });
    };

    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete invoice ${invoice.invoice_no}?`)) {
            setIsDeleting(true);
            router.delete(`/sales/invoices/${invoice.id}`, {
                onSuccess: () => {
                    router.visit('/sales/invoices');
                },
                onError: () => {
                    setIsDeleting(false);
                },
            });
        }
    };

    const handleViewInvoice = () => {
        router.visit(`/sales/invoices/${invoice.id}`);
    };

    const handleDownloadPDF = () => {
        window.open(`/sales/invoices/${invoice.id}/download-pdf`, '_blank');
    };

    const handleSendEmail = () => {
        if (!invoice.customer?.email) {
            alert('Customer email is required to send invoice.');
            return;
        }
        if (confirm(`Send invoice ${invoice.invoice_no} to ${invoice.customer?.name}?`)) {
            router.post(`/sales/invoices/${invoice.id}/send-email`, {}, {
                onSuccess: () => {
                    alert('Invoice sent successfully!');
                },
                onError: () => {
                    alert('Failed to send invoice. Please try again.');
                },
            });
        }
    };

    const formatDate = (date: string | null) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: string | number | null) => {
        if (!amount) return '$0.00';
        return `$${Number(amount).toFixed(2)}`;
    };

    return (
        <>
            <Head title={`Edit Invoice #${invoice.invoice_no}`} />
            <div className="min-h-screen bg-black p-6">
                <div className="max-w-5xl mx-auto space-y-6">
                    
                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black rounded-2xl border border-gray-800 p-6 shadow-lg">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                <Link href="/sales/invoices" className="hover:text-gray-300 transition-colors">
                                    Invoices
                                </Link>
                                <span>/</span>
                                <Link href={`/sales/invoices/${invoice.id}`} className="hover:text-gray-300 transition-colors">
                                    {invoice.invoice_no}
                                </Link>
                                <span>/</span>
                                <span className="font-medium text-gray-300">Edit</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                                    Edit Invoice #{invoice.invoice_no}
                                </h1>
                                <StatusBadge status={invoice.status} />
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
                            <button
                                onClick={handleViewInvoice}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all flex-1 md:flex-none justify-center"
                            >
                                <Eye className="h-4 w-4" />
                                View
                            </button>
                            <button
                                onClick={handleDownloadPDF}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all flex-1 md:flex-none justify-center"
                            >
                                <Download className="h-4 w-4" />
                                PDF
                            </button>
                            <button
                                onClick={handleSendEmail}
                                disabled={!invoice.customer?.email}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all flex-1 md:flex-none justify-center disabled:opacity-50"
                            >
                                <Mail className="h-4 w-4" />
                                Send
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-700 bg-black px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-900/20 transition-all flex-1 md:flex-none justify-center disabled:opacity-50"
                            >
                                {isDeleting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="h-4 w-4" />
                                )}
                                Delete
                            </button>
                            <Link 
                                href="/sales/invoices" 
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-black px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-900 transition-all flex-1 md:flex-none justify-center"
                            >
                                <X className="h-4 w-4" /> Cancel
                            </Link>
                            <button
                                type="submit"
                                form="edit-invoice-form"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50 transition-all hover:scale-[1.02] flex-1 md:flex-none justify-center disabled:opacity-50 disabled:hover:scale-100"
                                style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                            >
                                <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>

                    {/* Display validation errors */}
                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-xl border border-red-800 bg-red-950/20 p-4">
                            <h3 className="text-sm font-semibold text-red-400 flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                Please fix the following errors:
                            </h3>
                            <ul className="mt-2 list-disc pl-5 text-sm text-red-300">
                                {Object.entries(errors).map(([key, value]) => (
                                    <li key={key}>{value}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Invoice Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice No</span>
                                <Hash className="h-4 w-4 text-[#00AEEF]" />
                            </div>
                            <p className="mt-2 text-lg font-bold text-white">{invoice.invoice_no}</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</span>
                                <DollarSign className="h-4 w-4 text-green-400" />
                            </div>
                            <p className="mt-2 text-xl font-bold text-green-400">{formatCurrency(invoice.total_amount)}</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</span>
                                <div className="flex items-center gap-1">
                                    <span className={`inline-flex h-2 w-2 rounded-full ${
                                        invoice.status === 'Paid' ? 'bg-green-500' :
                                        invoice.status === 'Pending' ? 'bg-yellow-500' :
                                        invoice.status === 'Overdue' ? 'bg-red-500' :
                                        invoice.status === 'Sent' ? 'bg-blue-500' :
                                        invoice.status === 'Draft' ? 'bg-gray-500' : 'bg-gray-500'
                                    }`} />
                                </div>
                            </div>
                            <p className="mt-2 text-lg font-semibold text-white">{invoice.status}</p>
                        </div>
                        <div className="rounded-xl border border-gray-800 bg-black p-4 shadow-lg">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</span>
                                <User className="h-4 w-4 text-purple-400" />
                            </div>
                            <p className="mt-2 text-lg font-semibold text-white truncate">{invoice.customer?.name || '—'}</p>
                        </div>
                    </div>

                    {/* Form */}
                    <form id="edit-invoice-form" onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Main Fields */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <SectionCard title="Invoice Details" icon={FileText}>
                                <div className="space-y-4">
                                    <div>
                                        <FormLabel required>Booking / Order</FormLabel>
                                        <Select 
                                            value={data.booking_id} 
                                            onChange={e => setData('booking_id', e.target.value)}
                                            error={errors.booking_id}
                                            disabled
                                        >
                                            <option value="">Select Order</option>
                                            {orders.map((order) => (
                                                <option key={order.id} value={order.id}>
                                                    {order.reference} - {order.customer?.name || 'N/A'}
                                                </option>
                                            ))}
                                        </Select>
                                        <p className="mt-1 text-xs text-gray-500">Booking cannot be changed after invoice creation.</p>
                                    </div>
                                    <div>
                                        <FormLabel required>Customer</FormLabel>
                                        <Select 
                                            value={data.customer_id} 
                                            onChange={e => setData('customer_id', e.target.value)}
                                            error={errors.customer_id}
                                            disabled
                                        >
                                            <option value="">Select Customer</option>
                                            {customers.map((customer) => (
                                                <option key={customer.id} value={customer.id}>
                                                    {customer.name} {customer.phone ? `(${customer.phone})` : ''}
                                                </option>
                                            ))}
                                        </Select>
                                        <p className="mt-1 text-xs text-gray-500">Customer cannot be changed after invoice creation.</p>
                                    </div>
                                    <div>
                                        <FormLabel required>Status</FormLabel>
                                        <Select 
                                            value={data.status} 
                                            onChange={e => setData('status', e.target.value)}
                                            error={errors.status}
                                        >
                                            {Object.entries(statuses).map(([key, label]) => (
                                                <option key={key} value={key}>{label}</option>
                                            ))}
                                        </Select>
                                    </div>
                                    <div>
                                        <FormLabel>Payment Method</FormLabel>
                                        <Select 
                                            value={data.payment_method} 
                                            onChange={e => setData('payment_method', e.target.value)}
                                            error={errors.payment_method}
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
                                        </Select>
                                    </div>
                                    <div>
                                        <FormLabel>Payment Link</FormLabel>
                                        <Input 
                                            value={data.payment_link} 
                                            onChange={e => setData('payment_link', e.target.value)} 
                                            placeholder="https://payment.link/..."
                                            error={errors.payment_link}
                                        />
                                    </div>
                                </div>
                            </SectionCard>

                            <SectionCard title="Financial Details" icon={Receipt}>
                                <div className="space-y-4">
                                    <div>
                                        <FormLabel required>Amount ($)</FormLabel>
                                        <Input 
                                            type="number"
                                            value={data.amount} 
                                            onChange={e => setData('amount', e.target.value)} 
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            error={errors.amount}
                                        />
                                    </div>
                                    <div>
                                        <FormLabel>Tax ($)</FormLabel>
                                        <Input 
                                            type="number"
                                            value={data.tax} 
                                            onChange={e => setData('tax', e.target.value)} 
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            error={errors.tax}
                                        />
                                    </div>
                                    <div>
                                        <FormLabel>Discount ($)</FormLabel>
                                        <Input 
                                            type="number"
                                            value={data.discount} 
                                            onChange={e => setData('discount', e.target.value)} 
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            error={errors.discount}
                                        />
                                    </div>
                                    <div>
                                        <FormLabel required>Total Amount ($)</FormLabel>
                                        <Input 
                                            type="text"
                                            value={data.total_amount} 
                                            className="bg-gray-900/50 cursor-not-allowed"
                                            disabled
                                            error={errors.total_amount}
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Auto-calculated from Amount + Tax - Discount</p>
                                    </div>
                                </div>
                            </SectionCard>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <SectionCard title="Dates" icon={Calendar}>
                                <div className="space-y-4">
                                    <div>
                                        <FormLabel required>Invoice Date</FormLabel>
                                        <Input 
                                            type="date"
                                            value={data.invoice_date} 
                                            onChange={e => setData('invoice_date', e.target.value)} 
                                            error={errors.invoice_date}
                                        />
                                    </div>
                                    <div>
                                        <FormLabel>Due Date</FormLabel>
                                        <Input 
                                            type="date"
                                            value={data.due_date} 
                                            onChange={e => setData('due_date', e.target.value)} 
                                            error={errors.due_date}
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Must be on or after invoice date</p>
                                    </div>
                                </div>
                            </SectionCard>

                            <SectionCard title="Additional Information" icon={Info}>
                                <div>
                                    <FormLabel>Notes</FormLabel>
                                    <Textarea 
                                        value={data.notes} 
                                        onChange={e => setData('notes', e.target.value)} 
                                        placeholder="Add any additional notes..."
                                        error={errors.notes}
                                    />
                                </div>
                            </SectionCard>
                        </div>

                        {/* Form Actions */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-gray-800">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <FileText className="h-4 w-4" />
                                <span>Last updated: {formatDate(invoice.updated_at)}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                                <Link
                                    href={`/sales/invoices/${invoice.id}`}
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-900 transition-all text-sm font-medium text-gray-300"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Back to Invoice
                                </Link>
                                <Link
                                    href="/sales/invoices"
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-900 transition-all text-sm font-medium text-gray-300"
                                >
                                    <X className="h-4 w-4" />
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:scale-[1.02] shadow-lg shadow-[#00AEEF]/30 hover:shadow-[#00AEEF]/50 disabled:opacity-50 disabled:hover:scale-100"
                                    style={{ background: 'linear-gradient(135deg, #00AEEF, #0090CC)' }}
                                >
                                    <Save className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body {
                        background: white !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-break {
                        page-break-before: always;
                    }
                }
            `}</style>
        </>
    );
}