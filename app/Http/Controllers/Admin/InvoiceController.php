<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    /**
     * Display a listing of invoices.
     */
    public function index(Request $request): Response
    {
        $invoices = Invoice::with([
            'booking',
            'customer',
            'createdBy',
        ])
            ->when($request->search, function ($query, $search) {
                $query->where('invoice_no', 'like', "%{$search}%")
                    ->orWhereHas('booking', function ($q) use ($search) {
                        $q->where('reference', 'like', "%{$search}%");
                    })
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->payment_method, function ($query, $method) {
                $query->where('payment_method', $method);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // Stats
        $stats = [
            'total' => Invoice::count(),
            'totalAmount' => Invoice::sum('total_amount'),
            'paid' => Invoice::where('status', 'Paid')->count(),
            'pending' => Invoice::where('status', 'Pending')->count(),
            'overdue' => Invoice::where('status', 'Overdue')->count(),
            'draft' => Invoice::where('status', 'Draft')->count(),
        ];

        return Inertia::render('admin/invoices/index', [
            'invoices' => $invoices,
            'filters' => $request->only(['search', 'per_page', 'status', 'payment_method']),
            'stats' => $stats,
            'totalCount' => Invoice::count(),
        ]);
    }

    /**
     * Display the specified invoice.
     */
    public function show(Invoice $invoice): Response
    {
        $invoice->load([
            'booking' => function ($q) {
                $q->with([
                    'customer',
                    'vehicles',
                    'pickupAddress',
                    'deliveryAddress',
                    'bookedBy:id,name',
                    'approvedBy:id,name',
                ]);
            },
            'customer',
            'createdBy:id,name',
        ]);

        return Inertia::render('admin/invoices/show', [
            'invoice' => $invoice,
        ]);
    }

    /**
     * Download Invoice as PDF.
     */
    public function downloadPDF(Invoice $invoice)
    {
        $invoice->load([
            'booking' => function ($q) {
                $q->with([
                    'customer',
                    'vehicles',
                    'pickupAddress',
                    'deliveryAddress',
                ]);
            },
            'customer',
        ]);

        $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice]);

        return $pdf->download("Invoice-{$invoice->invoice_no}.pdf");
    }

    /**
     * Send Invoice via Email.
     */
    public function sendEmail(Invoice $invoice)
    {
        try {
            $invoice->load(['customer']);

            if (! $invoice->customer || ! $invoice->customer->email) {
                return response()->json([
                    'success' => false,
                    'message' => 'Customer email is required.',
                ], 422);
            }

            $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice]);
            $pdfContent = $pdf->output();

            \Mail::send('emails.invoice', ['invoice' => $invoice], function ($message) use ($invoice, $pdfContent) {
                $message->to($invoice->customer->email, $invoice->customer->name)
                    ->subject("Invoice {$invoice->invoice_no}")
                    ->attachData($pdfContent, "Invoice-{$invoice->invoice_no}.pdf");
            });

            return response()->json([
                'success' => true,
                'message' => 'Invoice sent successfully.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send invoice: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update invoice status.
     */
    public function updateStatus(Request $request, Invoice $invoice)
    {
        try {
            $validated = $request->validate([
                'status' => 'required|in:Draft,Sent,Pending,Partially Paid,Paid,Cancelled',
            ]);

            $invoice->update(['status' => $validated['status']]);

            return response()->json([
                'success' => true,
                'message' => 'Invoice status updated successfully.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update status: '.$e->getMessage(),
            ], 500);
        }
    }
}
