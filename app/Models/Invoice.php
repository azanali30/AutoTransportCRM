<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    // ─── Invoice Status Constants ─────────────────────────────────────────

    const STATUS_DRAFT = 'Draft';

    const STATUS_SENT = 'Sent';

    const STATUS_PENDING = 'Pending';

    const STATUS_PARTIALLY_PAID = 'Partially Paid';

    const STATUS_PAID = 'Paid';

    const STATUS_CANCELLED = 'Cancelled';

    const STATUS_OVERDUE = 'Overdue';

    // ─── Payment Method Constants ─────────────────────────────────────────

    const PAYMENT_ZELLE = 'Zelle';

    const PAYMENT_VENMO = 'Venmo';

    const PAYMENT_STRIPE = 'Stripe';

    const PAYMENT_ACH = 'ACH';

    const PAYMENT_CASH = 'Cash';

    const PAYMENT_CHECK = 'Check';

    const PAYMENT_WIRE_TRANSFER = 'Wire Transfer';

    const PAYMENT_OTHER = 'Other';

    protected $fillable = [
        'invoice_no',
        'booking_id',
        'customer_id',
        'amount',
        'tax',
        'discount',
        'total_amount',
        'invoice_date',
        'due_date',
        'payment_method',
        'payment_link',
        'invoice_type',
        'status',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'tax' => 'decimal:2',
        'discount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'invoice_date' => 'date',
        'due_date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    protected $appends = [
        'status_label',
        'status_color',
        'formatted_amount',
        'formatted_total',
        'is_paid',
        'is_overdue',
    ];

    protected static function booted(): void
    {
        static::creating(function (Invoice $invoice) {
            if (empty($invoice->invoice_no)) {
                $year = date('Y');
                $count = static::whereYear('created_at', $year)->count() + 1;
                $invoice->invoice_no = 'INV-'.$year.'-'.str_pad($count, 4, '0', STR_PAD_LEFT);
            }
        });
    }

    // ─── Relationships ─────────────────────────────────────────────────────

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class, 'booking_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'customer_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
    // ─── Accessors ─────────────────────────────────────────────────────────

    /**
     * ✅ FIXED: Get status label using Invoice's own statuses
     */
    public function getStatusLabelAttribute(): string
    {
        return self::getStatusLabel($this->status);
    }

    /**
     * Get status color.
     */
    public function getStatusColorAttribute(): string
    {
        return self::getStatusColor($this->status);
    }

    /**
     * Get formatted amount.
     */
    public function getFormattedAmountAttribute(): string
    {
        return '$'.number_format((float) $this->amount, 2);
    }

    /**
     * Get formatted total amount.
     */
    public function getFormattedTotalAttribute(): string
    {
        return '$'.number_format((float) $this->total_amount, 2);
    }

    /**
     * Check if invoice is paid.
     */
    public function getIsPaidAttribute(): bool
    {
        return $this->status === self::STATUS_PAID;
    }

    /**
     * Check if invoice is overdue.
     */
    public function getIsOverdueAttribute(): bool
    {
        return $this->due_date && $this->due_date->isPast() && $this->status !== self::STATUS_PAID;
    }

    // ─── Helper Methods ────────────────────────────────────────────────────

    /**
     * Get status label for a given status.
     */
    public static function getStatusLabel(?string $status): string
    {
        $labels = [
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_SENT => 'Sent',
            self::STATUS_PENDING => 'Pending',
            self::STATUS_PARTIALLY_PAID => 'Partially Paid',
            self::STATUS_PAID => 'Paid',
            self::STATUS_CANCELLED => 'Cancelled',
            self::STATUS_OVERDUE => 'Overdue',
        ];

        return $labels[$status] ?? $status ?? 'Unknown';
    }

    /**
     * Get status color for a given status.
     */
    public static function getStatusColor(?string $status): string
    {
        $colors = [
            self::STATUS_DRAFT => '#64748b',
            self::STATUS_SENT => '#3b82f6',
            self::STATUS_PENDING => '#d97706',
            self::STATUS_PARTIALLY_PAID => '#d97706',
            self::STATUS_PAID => '#059669',
            self::STATUS_CANCELLED => '#64748b',
            self::STATUS_OVERDUE => '#dc2626',
        ];

        return $colors[$status] ?? '#64748b';
    }

    /**
     * Get all statuses.
     */
    public static function getStatuses(): array
    {
        return [
            self::STATUS_DRAFT,
            self::STATUS_SENT,
            self::STATUS_PENDING,
            self::STATUS_PARTIALLY_PAID,
            self::STATUS_PAID,
            self::STATUS_CANCELLED,
            self::STATUS_OVERDUE,
        ];
    }

    /**
     * Get all statuses with labels.
     */
    public static function getStatusesWithLabels(): array
    {
        $statuses = [];
        foreach (self::getStatuses() as $status) {
            $statuses[$status] = self::getStatusLabel($status);
        }

        return $statuses;
    }

    /**
     * Get payment methods.
     */
    public static function getPaymentMethods(): array
    {
        return [
            self::PAYMENT_ZELLE => 'Zelle',
            self::PAYMENT_VENMO => 'Venmo',
            self::PAYMENT_STRIPE => 'Stripe',
            self::PAYMENT_ACH => 'ACH',
            self::PAYMENT_CASH => 'Cash',
            self::PAYMENT_CHECK => 'Check',
            self::PAYMENT_WIRE_TRANSFER => 'Wire Transfer',
            self::PAYMENT_OTHER => 'Other',
        ];
    }

    // ─── Scopes ────────────────────────────────────────────────────────────

    public function scopeDraft($query)
    {
        return $query->where('status', self::STATUS_DRAFT);
    }

    public function scopeSent($query)
    {
        return $query->where('status', self::STATUS_SENT);
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopePaid($query)
    {
        return $query->where('status', self::STATUS_PAID);
    }

    public function scopeCancelled($query)
    {
        return $query->where('status', self::STATUS_CANCELLED);
    }

    public function scopeOverdue($query)
    {
        return $query->where('status', self::STATUS_OVERDUE);
    }
}
