<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    // Role Constants
    const ROLE_ADMIN = 'admin';

    const ROLE_SALES_AGENT = 'sales_agent';

    const ROLE_DISPATCHER = 'dispatcher';

    const ROLE_USHIP_AGENT = 'uship_agent';

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'address',
        'city',
        'state',
        'zip',
        'status',
        'profile_photo',
        'email_verified_at',
        'last_login_at',
        'preferences',
        'created_by',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'preferences' => 'array',
        'status' => 'string',
    ];

    // ── Relationships ──────────────────────────────────────────
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'booked_by');
    }

    public function approvedBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'approved_by');
    }

    public function dispatchedBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'dispatched_by');
    }

    // ── Accessors ────────────────────────────────────────────────
    public function getAvatarAttribute(): string
    {
        return $this->profile_photo ?? 'https://ui-avatars.com/api/?name='.urlencode($this->name).'&background=00AEEF&color=fff&size=100';
    }

    public function getRoleLabelAttribute(): string
    {
        return [
            self::ROLE_ADMIN => 'Admin',
            self::ROLE_SALES_AGENT => 'Sales Agent',
            self::ROLE_DISPATCHER => 'Dispatcher',
            self::ROLE_USHIP_AGENT => 'UShip Agent',
        ][$this->role] ?? $this->role;
    }

    public function getStatusLabelAttribute(): string
    {
        return [
            'active' => 'Active',
            'inactive' => 'Inactive',
            'suspended' => 'Suspended',
        ][$this->status] ?? 'Active';
    }

    public function getStatusColorAttribute(): string
    {
        return [
            'active' => 'bg-green-100 text-green-700',
            'inactive' => 'bg-gray-100 text-gray-700',
            'suspended' => 'bg-red-100 text-red-700',
        ][$this->status] ?? 'bg-gray-100 text-gray-700';
    }

    public function getRoleColorAttribute(): string
    {
        return [
            self::ROLE_ADMIN => 'bg-purple-100 text-purple-700',
            self::ROLE_SALES_AGENT => 'bg-blue-100 text-blue-700',
            self::ROLE_DISPATCHER => 'bg-orange-100 text-orange-700',
            self::ROLE_USHIP_AGENT => 'bg-cyan-100 text-cyan-700',
        ][$this->role] ?? 'bg-gray-100 text-gray-700';
    }

    // ── Scopes ────────────────────────────────────────────────────
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    // ── Helper Methods ───────────────────────────────────────────
    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isSalesAgent(): bool
    {
        return $this->role === self::ROLE_SALES_AGENT;
    }

    public function isDispatcher(): bool
    {
        return $this->role === self::ROLE_DISPATCHER;
    }

    public function isUShipAgent(): bool
    {
        return $this->role === self::ROLE_USHIP_AGENT;
    }

    public function canAccessAdmin(): bool
    {
        return $this->isAdmin();
    }

    // ✅ ADD THIS METHOD - It's missing!
    public function dashboardRoute(): string
    {
        return match ($this->role) {
            self::ROLE_ADMIN => '/admin/dashboard',
            self::ROLE_SALES_AGENT => '/sales/dashboard',
            self::ROLE_DISPATCHER => '/dispatch/dashboard',
            self::ROLE_USHIP_AGENT => '/uship/dashboard',
            default => '/dashboard',
        };
    }

    // ── Get all roles as array ───────────────────────────────────
    public static function getRoles(): array
    {
        return [
            ['value' => self::ROLE_ADMIN, 'label' => 'Admin'],
            ['value' => self::ROLE_SALES_AGENT, 'label' => 'Sales Agent'],
            ['value' => self::ROLE_DISPATCHER, 'label' => 'Dispatcher'],
            ['value' => self::ROLE_USHIP_AGENT, 'label' => 'UShip Agent'],
        ];
    }

    public static function getRoleLabels(): array
    {
        return [
            self::ROLE_ADMIN => 'Admin',
            self::ROLE_SALES_AGENT => 'Sales Agent',
            self::ROLE_DISPATCHER => 'Dispatcher',
            self::ROLE_USHIP_AGENT => 'UShip Agent',
        ];
    }
}
