<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Carrier extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'company_name',
        'mc_number',
        'dot_number',
        'contact_person',
        'phone',
        'email',
        'address',
        'city',
        'state',
        'zip',
        'country',
        'trailer_types',
        'insurance_expiry',
        'operating_states',        // ✅ Added
        'current_location',
        'current_route',
        'available_capacity',
        'rating',
        'status',
        'internal_notes',
        'created_by',
    ];

    protected $casts = [
        'trailer_types' => 'array',       // ✅ JSON array
        'operating_states' => 'array',    // ✅ JSON array
        'insurance_expiry' => 'date',
        'rating' => 'decimal:1',
        'available_capacity' => 'integer',
    ];

    // ── Status Constants ───────────────────────────────────────
    const STATUS_ACTIVE = 'active';
    const STATUS_INACTIVE = 'inactive';
    const STATUS_SUSPENDED = 'suspended';

    // ── Relationships ──────────────────────────────────────────
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    // ── Scopes ──────────────────────────────────────────────────
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', self::STATUS_ACTIVE)
            ->where('available_capacity', '>', 0);
    }

    public function scopeSearch($query, $search)
    {
        if (! $search) {
            return $query;
        }

        return $query->where(function ($q) use ($search) {
            $q->where('company_name', 'like', "%{$search}%")
                ->orWhere('mc_number', 'like', "%{$search}%")
                ->orWhere('dot_number', 'like', "%{$search}%")
                ->orWhere('contact_person', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('city', 'like', "%{$search}%");
        });
    }

    public function scopeByTrailerType($query, $type)
    {
        return $query->whereJsonContains('trailer_types', $type);
    }

    public function scopeByState($query, $state)
    {
        return $query->where('state', $state);
    }

    public function scopeByOperatingState($query, $state)
    {
        return $query->whereJsonContains('operating_states', $state);
    }

    // ── Accessors ──────────────────────────────────────────────
    public function getStatusLabelAttribute(): string
    {
        return [
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_INACTIVE => 'Inactive',
            self::STATUS_SUSPENDED => 'Suspended',
        ][$this->status] ?? $this->status;
    }

    public function getStatusColorAttribute(): string
    {
        return [
            self::STATUS_ACTIVE => 'bg-green-100 text-green-700',
            self::STATUS_INACTIVE => 'bg-yellow-100 text-yellow-700',
            self::STATUS_SUSPENDED => 'bg-red-100 text-red-700',
        ][$this->status] ?? 'bg-gray-100 text-gray-700';
    }

    public function getFullAddressAttribute(): string
    {
        $parts = array_filter([
            $this->address,
            $this->city,
            $this->state,
            $this->zip,
            $this->country,
        ]);

        return implode(', ', $parts) ?: 'N/A';
    }

    public function getTrailerTypesListAttribute(): string
    {
        if (empty($this->trailer_types)) {
            return 'N/A';
        }

        $labels = [
            'open' => 'Open',
            'enclosed' => 'Enclosed',
            'tow_away' => 'Tow Away',
            'flatbed' => 'Flatbed',
            'refrigerated' => 'Refrigerated',
            'dry_van' => 'Dry Van',
        ];

        $types = array_map(function ($type) use ($labels) {
            return $labels[$type] ?? ucfirst(str_replace('_', ' ', $type));
        }, $this->trailer_types);

        return implode(', ', $types);
    }

    public function getOperatingStatesListAttribute(): string
    {
        if (empty($this->operating_states)) {
            return 'N/A';
        }

        return implode(', ', $this->operating_states);
    }

    public function getDisplayNameAttribute(): string
    {
        return $this->company_name . ' (MC: ' . $this->mc_number . ')';
    }

    public function getIsAvailableAttribute(): bool
    {
        return $this->status === self::STATUS_ACTIVE && $this->available_capacity > 0;
    }

    public function getRatingStarsAttribute(): string
    {
        $rating = $this->rating ?? 0;
        $full = floor($rating);
        $half = $rating - $full >= 0.5 ? 1 : 0;
        $empty = 5 - $full - $half;

        return str_repeat('★', $full) . str_repeat('½', $half) . str_repeat('☆', $empty);
    }
}