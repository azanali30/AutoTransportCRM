<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingAuctionDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'auction_name',
        'buyer_name',
        'buyer_number',
        'stock_number',
        'gate_pass_number',
        'gate_pin',
        'pickup_slip_number',
        'additional_info',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
