<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingAddress extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'type',
        'contact_name',
        'email',
        'phone_primary',
        'phone_secondary',
        'zip_code',
        'state',
        'city',
        'location',
        'address',
        'scheduled_at',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
