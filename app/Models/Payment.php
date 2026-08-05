<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'order_id',
        'customer_id',
        'amount',
        'payment_method',
        'status',
        'transaction_id',
        'payment_date',
        'received_by', // ✅ Add this field
        'notes',
        'created_by',
    'payment_ref',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // ─── Relationships ─────────────────────────────────────────────────────

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class, 'invoice_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Booking::class, 'order_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'customer_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * ✅ ADD THIS: Get the user who received the payment.
     */
    public function receivedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }

    // ─── Accessors ─────────────────────────────────────────────────────────

    public function getStatusLabelAttribute(): string
    {
        $labels = [
            'Pending' => 'Pending',
            'Completed' => 'Completed',
            'Failed' => 'Failed',
            'Refunded' => 'Refunded',
        ];

        return $labels[$this->status] ?? $this->status ?? 'Pending';
    }

    public function getStatusColorAttribute(): string
    {
        $colors = [
            'Pending' => '#d97706',
            'Completed' => '#059669',
            'Failed' => '#dc2626',
            'Refunded' => '#64748b',
        ];

        return $colors[$this->status] ?? '#64748b';
    }

    public function getFormattedAmountAttribute(): string
    {
        return '$'.number_format((float) $this->amount, 2);
    }

    // ─── Scopes ────────────────────────────────────────────────────────────

    public function scopePending($query)
    {
        return $query->where('status', 'Pending');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'Completed');
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'Failed');
    }

    public function scopeRefunded($query)
    {
        return $query->where('status', 'Refunded');
    }
}
