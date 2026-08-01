<?php

namespace App\Models;


    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;
    use Illuminate\Database\Eloquent\Relations\BelongsTo;
    use Illuminate\Database\Eloquent\Relations\HasMany;
    use Illuminate\Database\Eloquent\Relations\HasOne;
    use Illuminate\Database\Eloquent\SoftDeletes;

    class Booking extends Model
    {
        use HasFactory, SoftDeletes;

        protected $fillable = [
            'reference',
            'customer_id',
            'booked_by',
            'approved_by',
            'payment_mode',
            'truck_type',
            'sales_amount',
            'dispatcher_amount',
            'driver_amount',
            'request_status',
            'deal_status',
            'is_auction',
            'notes',
            'driver_id',
            'carrier_id',
            'carrier_name',
            'dispatch_status',
            'dispatch_date',
            'estimated_pickup',
            'estimated_delivery',
            'order_source',
            'carrier_rate',
            'broker_fee',
            'dispatcher_notes',
            'dispatched_by',
        ];

        protected $appends = [
            'profit',
            'total_paid',
            'remaining_balance',
            'dispatch_status_label',
            'dispatch_status_color',
            'dispatch_status_short',
            'dispatch_status_bg',
            'order_source_label',
            'order_source_color',
            'status_label',
            'deal_status_label'
        ];

        protected $casts = [
            'is_auction' => 'boolean',
            'sales_amount' => 'decimal:2',
            'dispatcher_amount' => 'decimal:2',
            'driver_amount' => 'decimal:2',
            'carrier_rate' => 'decimal:2',
            'broker_fee' => 'decimal:2',
            'estimated_pickup' => 'datetime',
            'estimated_delivery' => 'datetime',
            'dispatch_date' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'order_source' => 'string',
        ];

        // ── Auto-generate reference on create ──────────────────
        protected static function booted(): void
        {
            static::creating(function (Booking $booking) {
                if (empty($booking->reference)) {
                    $year = date('Y');
                    $count = static::whereYear('created_at', $year)->count() + 1;
                    $booking->reference = 'NR-'.$year.'-'.str_pad($count, 4, '0', STR_PAD_LEFT);
                }
            });

            // ✅ Normalize dispatch_status on save
            static::saving(function (Booking $booking) {
                if ($booking->dispatch_status) {
                    // Convert to lowercase
                    $booking->dispatch_status = strtolower($booking->dispatch_status);

                    // Map variations to standard values
                    $mapping = [
                        'pending' => 'listed',
                        'assigned' => 'dispatched',
                        'in_transit' => 'dispatched',
                        'in transit' => 'dispatched',
                        'completed' => 'delivered',
                        'picked up' => 'picked_up',
                        'pickedup' => 'picked_up',
                        'dispatched' => 'dispatched',
                        'listed' => 'listed',
                        'delivered' => 'delivered',
                        'cancelled' => 'cancelled',
                    ];

                    if (isset($mapping[$booking->dispatch_status])) {
                        $booking->dispatch_status = $mapping[$booking->dispatch_status];
                    }
                }
            });
        }

        // ── Status Methods ──────────────────────────────────────
        public static function getDispatchStatuses(): array
        {
            return [
                'listed' => 'Listed',
                'dispatched' => 'Dispatched',
                'picked_up' => 'Picked Up',
                'delivered' => 'Delivered',
                'cancelled' => 'Cancelled',
            ];
        }

        public static function getRequestStatuses(): array
        {
            return [
                'Pending' => 'Pending',
                'Approved' => 'Approved',
                'Rejected' => 'Rejected',
                'In Transit' => 'In Transit',
                'Delivered' => 'Delivered',
                'Cancelled' => 'Cancelled',
                'Completed' => 'Completed',
            ];
        }

        public static function getDealStatuses(): array
        {
            return [
                'Open' => 'Open',
                'Won' => 'Won',
                'Lost' => 'Lost',
                'On Hold' => 'On Hold',
            ];
        }

        public static function getPaymentModes(): array
        {
            return [
                'Zelle' => 'Zelle',
                'Cash' => 'Cash',
                'Credit Card' => 'Credit Card',
                'Bank Transfer' => 'Bank Transfer',
            ];
        }

        // ✅ Order Source Statuses
        public static function getOrderSources(): array
        {
            return [
                'uship' => 'UShip Lead',
                'cold_outreach' => 'Cold Outreach',
            ];
        }

        // ── Accessors ────────────────────────────────────────────
        public function getProfitAttribute(): ?string
        {
            if ($this->dispatcher_amount === null || $this->sales_amount === null) {
                return null;
            }

            return number_format((float) $this->sales_amount - (float) $this->dispatcher_amount, 2);
        }

        // ✅ Order Source Accessors
        public function getOrderSourceLabelAttribute(): string
        {
            return match($this->order_source) {
                'uship' => 'UShip Lead',
                'cold_outreach' => 'Cold Outreach',
                default => '—',
            };
        }

        public function getOrderSourceColorAttribute(): string
        {
            return match($this->order_source) {
                'uship' => '#00AEEF',
                'cold_outreach' => '#F97316',
                default => '#64748b',
            };
        }

        public function getOrderSourceBgAttribute(): string
        {
            return match($this->order_source) {
                'uship' => '#eff6ff',
                'cold_outreach' => '#fff7ed',
                default => '#f1f5f9',
            };
        }

        public function getOrderSourceIconAttribute(): string
        {
            return match($this->order_source) {
                'uship' => 'Ship',
                'cold_outreach' => 'Phone',
                default => 'Circle',
            };
        }

        public function getTotalPaidAttribute(): float
        {
            if ($this->relationLoaded('payments')) {
                return (float) $this->payments->where('status', 'Completed')->sum('amount');
            }

            return (float) $this->payments()->where('status', 'Completed')->sum('amount');
        }

        public function getRemainingBalanceAttribute(): float
        {
            return (float) $this->sales_amount - $this->total_paid;
        }

        public function getStatusLabelAttribute(): ?string
{
    return self::getRequestStatuses()[$this->request_status] ?? $this->request_status;
}

        // ✅ Normalized dispatch status label
        public function getDispatchStatusLabelAttribute(): string
        {
            $status = strtolower($this->dispatch_status);
            $statuses = self::getDispatchStatuses();

            return $statuses[$status] ?? ucfirst(str_replace('_', ' ', $status));
        }

        // ✅ Get dispatch status color for frontend
        public function getDispatchStatusColorAttribute(): string
        {
            $status = strtolower($this->dispatch_status);
            $colors = [
                'listed' => '#0284c7',
                'dispatched' => '#d97706',
                'picked_up' => '#2563eb',
                'delivered' => '#059669',
                'cancelled' => '#dc2626',
            ];

            return $colors[$status] ?? '#64748b';
        }

        // ✅ Get dispatch status short code
        public function getDispatchStatusShortAttribute(): string
        {
            $status = strtolower($this->dispatch_status);
            $shorts = [
                'listed' => 'L',
                'dispatched' => 'D',
                'picked_up' => 'P',
                'delivered' => 'd',
                'cancelled' => 'C',
            ];

            return $shorts[$status] ?? 'L';
        }

        // ✅ Get dispatch status background color
        public function getDispatchStatusBgAttribute(): string
        {
            $status = strtolower($this->dispatch_status);
            $colors = [
                'listed' => '#e0f2fe',
                'dispatched' => '#fef3c7',
                'picked_up' => '#dbeafe',
                'delivered' => '#d1fae5',
                'cancelled' => '#fee2e2',
            ];

            return $colors[$status] ?? '#f1f5f9';
        }

        public function getDealStatusLabelAttribute(): ?string
        {
            return self::getDealStatuses()[$this->deal_status] ?? $this->deal_status;
        }

        // ── Scopes ────────────────────────────────────────────────
        public function scopePending($query)
        {
            return $query->where('request_status', 'Pending');
        }

        public function scopeApproved($query)
        {
            return $query->where('request_status', 'Approved');
        }

        public function scopeInTransit($query)
        {
            return $query->where('request_status', 'In Transit');
        }

        public function scopeCompleted($query)
        {
            return $query->where('request_status', 'Completed');
        }

        public function scopeCancelled($query)
        {
            return $query->where('request_status', 'Cancelled');
        }

        // ✅ Order Source Scopes
        public function scopeUship($query)
        {
            return $query->where('order_source', 'uship');
        }

        public function scopeColdOutreach($query)
        {
            return $query->where('order_source', 'cold_outreach');
        }

        public function scopeOrderSourceNull($query)
        {
            return $query->whereNull('order_source');
        }

        public function scopeOrderSource($query, $source)
        {
            if ($source === 'null') {
                return $query->whereNull('order_source');
            }
            return $query->where('order_source', $source);
        }

        // Dispatch Status Scopes
        public function scopeListed($query)
        {
            return $query->whereRaw('LOWER(dispatch_status) = ?', ['listed']);
        }

        public function scopeDispatched($query)
        {
            return $query->whereRaw('LOWER(dispatch_status) = ?', ['dispatched']);
        }

        public function scopePickedUp($query)
        {
            return $query->whereRaw('LOWER(dispatch_status) IN (?, ?)', ['picked_up', 'picked up']);
        }

        public function scopeDelivered($query)
        {
            return $query->whereRaw('LOWER(dispatch_status) = ?', ['delivered']);
        }

        // ── Relationships ───────────────────────────────────────
        public function payments(): HasMany
        {
            return $this->hasMany(Payment::class, 'order_id');
        }

        public function customer(): BelongsTo
        {
            return $this->belongsTo(Customer::class);
        }

        public function bookedBy(): BelongsTo
        {
            return $this->belongsTo(User::class, 'booked_by');
        }

        public function approvedBy(): BelongsTo
        {
            return $this->belongsTo(User::class, 'approved_by');
        }

        public function dispatchedBy(): BelongsTo
        {
            return $this->belongsTo(User::class, 'dispatched_by');
        }

        public function driver(): BelongsTo
        {
            return $this->belongsTo(User::class, 'driver_id');
        }

        public function carrier(): BelongsTo
        {
            return $this->belongsTo(Carrier::class);
        }

        public function vehicles(): HasMany
        {
            return $this->hasMany(BookingVehicle::class);
        }

        public function addresses(): HasMany
        {
            return $this->hasMany(BookingAddress::class);
        }

        public function pickupAddress(): HasOne
        {
            return $this->hasOne(BookingAddress::class, 'booking_id')->where('type', 'pickup');
        }

        public function deliveryAddress(): HasOne
        {
            return $this->hasOne(BookingAddress::class, 'booking_id')->where('type', 'delivery');
        }

        public function auctionDetails(): HasOne
        {
            return $this->hasOne(BookingAuctionDetail::class);
        }

        // ── Helper Methods ──────────────────────────────────────
        public function isPending(): bool
        {
            return $this->request_status === 'Pending';
        }

        public function isApproved(): bool
        {
            return $this->request_status === 'Approved';
        }

        public function isInTransit(): bool
        {
            return $this->request_status === 'In Transit' ||
                strtolower($this->dispatch_status) === 'dispatched';
        }

        public function isCompleted(): bool
        {
            return $this->request_status === 'Completed' ||
                $this->request_status === 'Delivered' ||
                strtolower($this->dispatch_status) === 'delivered';
        }

        public function isCancelled(): bool
        {
            return $this->request_status === 'Cancelled' ||
                strtolower($this->dispatch_status) === 'cancelled';
        }

        public function isAuction(): bool
        {
            return (bool) $this->is_auction;
        }

        public function hasCarrier(): bool
        {
            return ! is_null($this->carrier_id);
        }

        public function hasDriver(): bool
        {
            return ! is_null($this->driver_id);
        }

        public function getProfitAmount(): float
        {
            return (float) $this->sales_amount - (float) $this->dispatcher_amount;
        }

        public function getTotalRevenue(): float
        {
            return (float) $this->dispatcher_amount;
        }

        // ✅ Helper to check if booking is dispatchable
        public function isDispatchable(): bool
        {
            $status = strtolower($this->dispatch_status);

            return $this->request_status === 'Approved' &&
                in_array($status, ['listed', 'pending']);
        }

        // ✅ Helper to check if booking can be cancelled
        public function isCancellable(): bool
        {
            $status = strtolower($this->dispatch_status);

            return ! in_array($status, ['delivered', 'cancelled']);
        }

        // ✅ Check if booking is from UShip
        public function isFromUship(): bool
        {
            return $this->order_source === 'uship';
        }

        // ✅ Check if booking is from Cold Outreach
        public function isFromColdOutreach(): bool
        {
            return $this->order_source === 'cold_outreach';
        }

        // ✅ Check if order source is set
        public function hasOrderSource(): bool
        {
            return ! is_null($this->order_source);
        }
    }