<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingVehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'brand',
        'model',
        'make_year',
        'vin',
        'licence_number',
        'color',
        'brakes',
        'running_condition',
        'rolls',
        'powered_by',
        'additional_info',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
