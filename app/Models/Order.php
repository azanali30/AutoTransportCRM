<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = [
        'reference',
        'customer_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'pickup_city',
        'pickup_state',
        'pickup_address',
        'delivery_city',
        'delivery_state',
        'delivery_address',
        'truck_type',
        'weight',
        'distance',
        'sales_amount',
        'carrier_id',
        'carrier_name',
        'status',
        'dispatch_status',
        'notes',
    ];

    protected $casts = [
        'sales_amount' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function carrier(): BelongsTo
    {
        return $this->belongsTo(Carrier::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    // Accessors
    public function getStatusLabelAttribute(): string
    {
        $statuses = [
            'Pending' => 'Pending',
            'Confirmed' => 'Confirmed',
            'In Transit' => 'In Transit',
            'Delivered' => 'Delivered',
            'Cancelled' => 'Cancelled',
        ];

        return $statuses[$this->status] ?? $this->status;
    }

    public function getDispatchStatusLabelAttribute(): string
    {
        $statuses = [
            'waiting_for_dispatch' => 'Waiting for Dispatch',
            'carrier_assigned' => 'Carrier Assigned',
            'picked_up' => 'Picked Up',
            'in_transit' => 'In Transit',
            'delivered' => 'Delivered',
            'cancelled' => 'Cancelled',
        ];

        return $statuses[$this->dispatch_status] ?? $this->dispatch_status;
    }
}
