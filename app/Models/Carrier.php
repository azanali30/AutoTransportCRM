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
        'operating_states',
        'current_location',
        'current_route',
        'available_capacity',
        'rating',
        'status',
        'internal_notes',
        'created_by',
    ];

    protected $casts = [
        'trailer_types' => 'array',
        'operating_states' => 'array',
        'insurance_expiry' => 'date',
        'rating' => 'decimal:1',
        'available_capacity' => 'integer',
    ];

    // ── Relationships ──────────────────────────────────────────
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // ── Scopes ──────────────────────────────────────────────────

    // ✅ Add this scope
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', 'active')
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

    // ── Accessors ──────────────────────────────────────────────
    public function getStatusLabelAttribute(): string
    {
        return [
            'active' => 'Active',
            'inactive' => 'Inactive',
            'suspended' => 'Suspended',
        ][$this->status] ?? $this->status;
    }

    public function getStatusColorAttribute(): string
    {
        return [
            'active' => 'bg-green-100 text-green-700',
            'inactive' => 'bg-gray-100 text-gray-700',
            'suspended' => 'bg-red-100 text-red-700',
        ][$this->status] ?? 'bg-gray-100 text-gray-700';
    }
}
