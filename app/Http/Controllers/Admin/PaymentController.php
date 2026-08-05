<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $payments = Payment::with(['order', 'customer', 'receivedBy'])
            ->when($request->search, function ($query, $search) {
                $query->where('payment_ref', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('order', function ($q) use ($search) {
                        $q->where('reference', 'like', "%{$search}%");
                    });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->payment_method, function ($query, $method) {
                $query->where('payment_method', $method);
            })
            ->when($request->payment_type, function ($query, $type) {
                $query->where('payment_type', $type);
            })
            ->latest()
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        $stats = [
            'total' => Payment::count(),
            'totalAmount' => Payment::sum('amount'),
            'completed' => Payment::where('status', 'Completed')->count(),
            'pending' => Payment::where('status', 'Pending')->count(),
            'failed' => Payment::where('status', 'Failed')->count(),
            'refunded' => Payment::where('status', 'Refunded')->count(),
        ];

        return Inertia::render('admin/payments/index', [
            'payments' => $payments,
            'filters' => $request->only(['search', 'per_page', 'status', 'payment_method', 'payment_type']),
            'stats' => $stats,
            'totalCount' => Payment::count(),
        ]);
    }

    public function show(Payment $payment): Response
    {
        $payment->load([
            'order' => function ($q) {
                $q->with(['customer']);
            },
            'customer',
            'receivedBy',
        ]);

        return Inertia::render('admin/payments/show', [
            'payment' => $payment,
        ]);
    }
}
