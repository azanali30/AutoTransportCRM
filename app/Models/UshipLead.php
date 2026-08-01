<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class UshipLead extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'assigned_by',
        'sales_agent_id',
        'status',
        'uship_listing_id',
        'pickup_city',
        'pickup_state',
        'delivery_city',
        'delivery_state',
        'category',
        'pickup_from',
        'pickup_to',
        'lowest_offer',
        'service_type',
        'year',
        'make',
        'model',
        'vin',
        'stock',
        'vehicle_runs',
        'modified',
        'sidecar',
        'trike',
        'on_trailer',
        'length',
        'width',
        'height',
        'ground_clearance',
        'wheel_base',
        'curb_weight',
        'customer_name',
        'customer_phone',
        'customer_email',
        'dealership_name',
        'dealership_address',
        'dealership_phone',
        'notes',
        'images',
    ];

    protected $casts = [
        'pickup_from' => 'date',
        'pickup_to' => 'date',
        'vehicle_runs' => 'boolean',
        'modified' => 'boolean',
        'sidecar' => 'boolean',
        'trike' => 'boolean',
        'on_trailer' => 'boolean',
        'images' => 'array',
    ];

    public function ushipAgent()
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function salesAgent()
    {
        return $this->belongsTo(User::class, 'sales_agent_id');
    }
}
