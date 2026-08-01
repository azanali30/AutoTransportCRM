<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'phone_secondary',
        'company',
        'type',
        'status',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    // ── Status Constants ───────────────────────────────────────
    const STATUS_ACTIVE = 'active';

    const STATUS_INACTIVE = 'inactive';

    const STATUS_LEAD = 'lead';

    const STATUS_CUSTOMER = 'customer';

    const STATUS_LISTED = 'Listed';

    const STATUS_DISPATCH = 'Dispatch';

    const STATUS_PICKUP = 'Pickup';

    const STATUS_DELIVERED = 'Delivered';

    const STATUS_CANCEL = 'Cancel';

    // ── Type Constants ────────────────────────────────────────
    const TYPE_INDIVIDUAL = 'individual';

    const TYPE_BUSINESS = 'business';

    // ── Get Statuses ──────────────────────────────────────────
    public static function getStatuses(): array
    {
        return [
            self::STATUS_ACTIVE,
            self::STATUS_INACTIVE,
            self::STATUS_LEAD,
            self::STATUS_CUSTOMER,
            self::STATUS_LISTED,
            self::STATUS_DISPATCH,
            self::STATUS_PICKUP,
            self::STATUS_DELIVERED,
            self::STATUS_CANCEL,
        ];
    }

    // ── Get Statuses with Labels ──────────────────────────────
    public static function getStatusesWithLabels(): array
    {
        return [
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_INACTIVE => 'Inactive',
            self::STATUS_LEAD => 'Lead',
            self::STATUS_CUSTOMER => 'Customer',
            self::STATUS_LISTED => 'Listed',
            self::STATUS_DISPATCH => 'Dispatch',
            self::STATUS_PICKUP => 'Pickup',
            self::STATUS_DELIVERED => 'Delivered',
            self::STATUS_CANCEL => 'Cancel',
        ];
    }

    // ── Get Types ──────────────────────────────────────────────
    public static function getTypes(): array
    {
        return [
            self::TYPE_INDIVIDUAL,
            self::TYPE_BUSINESS,
        ];
    }

    // ✅ ADD THIS METHOD - Get Types with Labels
    public static function getTypesWithLabels(): array
    {
        return [
            self::TYPE_INDIVIDUAL => 'Individual',
            self::TYPE_BUSINESS => 'Business',
        ];
    }

    // ── Relationships ──────────────────────────────────────────

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    // ── Accessors ─────────────────────────────────────────────

    public function getFullNameAttribute(): string
    {
        return $this->name ?? 'Unknown';
    }

    public function getFullPhoneAttribute(): string
    {
        $phones = array_filter([$this->phone, $this->phone_secondary]);

        return implode(' | ', $phones) ?: 'N/A';
    }

    public function getDisplayNameAttribute(): string
    {
        $parts = array_filter([$this->name, $this->company]);

        return implode(' - ', $parts) ?: $this->name ?? 'Unknown';
    }

    public function getStatusLabelAttribute(): string
    {
        return self::getStatusesWithLabels()[$this->status] ?? $this->status ?? 'Active';
    }

    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_ACTIVE => 'bg-green-100 text-green-700',
            self::STATUS_INACTIVE => 'bg-gray-100 text-gray-700',
            self::STATUS_LEAD => 'bg-yellow-100 text-yellow-700',
            self::STATUS_CUSTOMER => 'bg-blue-100 text-blue-700',
            self::STATUS_LISTED => 'bg-indigo-100 text-indigo-700',
            self::STATUS_DISPATCH => 'bg-orange-100 text-orange-700',
            self::STATUS_PICKUP => 'bg-purple-100 text-purple-700',
            self::STATUS_DELIVERED => 'bg-green-100 text-green-700',
            self::STATUS_CANCEL => 'bg-red-100 text-red-700',
            default => 'bg-gray-100 text-gray-700',
        };
    }

    public function getTypeLabelAttribute(): string
    {
        return self::getTypesWithLabels()[$this->type] ?? $this->type ?? 'Individual';
    }

    // ── Scopes ──────────────────────────────────────────────────

    public function scopeOwnedBy($query, $userId)
    {
        return $query->where('created_by', $userId);
    }

    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('phone_secondary', 'like', "%{$search}%")
                ->orWhere('company', 'like', "%{$search}%");
        });
    }

    public function scopeWithEmail($query)
    {
        return $query->whereNotNull('email')->where('email', '!=', '');
    }

    public function scopeWithPhone($query)
    {
        return $query->whereNotNull('phone')->where('phone', '!=', '');
    }
}
