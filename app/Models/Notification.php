<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Notification extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'title',
        'message',
        'type',
        'reference_id',
        'reference_type',
        'is_read',
        'read_at',
        'url',
        'created_by',
        'data',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_read' => 'boolean',
        'read_at' => 'datetime',
        'data' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array<int, string>
     */
    protected $appends = [
        'time_ago',
        'icon',
        'color',
        'status_label',
    ];

    // ─── Relationships ─────────────────────────────────────────

    /**
     * Get the user that owns the notification.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the user who created the notification.
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the referenced model (polymorphic).
     */
    public function reference(): MorphTo
    {
        return $this->morphTo('reference', 'reference_type', 'reference_id');
    }

    // ─── Scopes ────────────────────────────────────────────────

    /**
     * Scope a query to only include unread notifications.
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope a query to only include read notifications.
     */
    public function scopeRead($query)
    {
        return $query->where('is_read', true);
    }

    /**
     * Scope a query to filter by user.
     */
    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Scope a query to filter by type.
     */
    public function scopeType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope a query to get latest notifications.
     */
    public function scopeLatest($query)
    {
        return $query->orderBy('created_at', 'desc');
    }

    /**
     * Scope a query to get notifications older than given date.
     */
    public function scopeOlderThan($query, $date)
    {
        return $query->where('created_at', '<', $date);
    }

    // ─── Accessors ─────────────────────────────────────────────

    /**
     * Get the time ago string.
     */
    public function getTimeAgoAttribute(): string
    {
        return $this->created_at?->diffForHumans() ?? 'Just now';
    }

    /**
     * Get the icon based on notification type.
     */
    public function getIconAttribute(): string
    {
        return match ($this->type) {
            'booking' => '📋',
            'dispatch' => '🚚',
            'uship_lead' => '🚢',
            'payment' => '💰',
            'invoice' => '📄',
            'lead_assigned' => '👤',
            'lead_created' => '📝',
            'lead_updated' => '✏️',
            'carrier_assigned' => '🏢',
            'status_update' => '🔄',
            'new_message' => '💬',
            'quote_sent' => '📨',
            'customer_registered' => '👋',
            'reminder' => '⏰',
            'alert' => '⚠️',
            'system' => '⚙️',
            default => '🔔',
        };
    }

    /**
     * Get the color based on notification type.
     */
    public function getColorAttribute(): string
    {
        return match ($this->type) {
            'booking' => '#3b82f6',
            'dispatch' => '#f59e0b',
            'uship_lead' => '#00AEEF',
            'payment' => '#10b981',
            'invoice' => '#8b5cf6',
            'lead_assigned' => '#f97316',
            'lead_created' => '#8B5CF6',
            'lead_updated' => '#6366f1',
            'carrier_assigned' => '#14b8a6',
            'status_update' => '#6366f1',
            'new_message' => '#06b6d4',
            'quote_sent' => '#f59e0b',
            'customer_registered' => '#22c55e',
            'reminder' => '#eab308',
            'alert' => '#ef4444',
            'system' => '#64748b',
            default => '#64748b',
        };
    }

    /**
     * Get the status label.
     */
    public function getStatusLabelAttribute(): string
    {
        return $this->is_read ? 'Read' : 'Unread';
    }

    /**
     * Get the type label in human readable format.
     */
    public function getTypeLabelAttribute(): string
    {
        $labels = [
            'booking' => 'Booking',
            'dispatch' => 'Dispatch',
            'uship_lead' => 'UShip Lead',
            'payment' => 'Payment',
            'invoice' => 'Invoice',
            'lead_assigned' => 'Lead Assigned',
            'lead_created' => 'Lead Created',
            'lead_updated' => 'Lead Updated',
            'carrier_assigned' => 'Carrier Assigned',
            'status_update' => 'Status Update',
            'new_message' => 'New Message',
            'quote_sent' => 'Quote Sent',
            'customer_registered' => 'Customer Registered',
            'reminder' => 'Reminder',
            'alert' => 'Alert',
            'system' => 'System',
        ];
        
        return $labels[$this->type] ?? ucfirst($this->type);
    }

    /**
     * Get a specific value from data array.
     */
    public function getDataValue(string $key, $default = null)
    {
        return $this->data[$key] ?? $default;
    }

    /**
     * Get the formatted amount from data.
     */
    public function getAmountAttribute(): ?string
    {
        $amount = $this->getDataValue('amount');
        return $amount ? '$' . number_format($amount, 2) : null;
    }

    /**
     * Get the customer name from data.
     */
    public function getCustomerNameAttribute(): ?string
    {
        return $this->getDataValue('customer_name');
    }

    /**
     * Get the booking reference from data.
     */
    public function getBookingReferenceAttribute(): ?string
    {
        return $this->getDataValue('booking_reference');
    }

    /**
     * Get the URL with full path.
     */
    public function getFullUrlAttribute(): ?string
    {
        if (!$this->url) {
            return null;
        }
        
        // If URL is already absolute
        if (str_starts_with($this->url, 'http')) {
            return $this->url;
        }
        
        // If URL is relative, prepend app URL
        return url($this->url);
    }

    // ─── Helper Methods ────────────────────────────────────────

    /**
     * Mark the notification as read.
     */
    public function markAsRead(): void
    {
        $this->update([
            'is_read' => true,
            'read_at' => now(),
        ]);
    }

    /**
     * Mark the notification as unread.
     */
    public function markAsUnread(): void
    {
        $this->update([
            'is_read' => false,
            'read_at' => null,
        ]);
    }

    /**
     * Mark all user notifications as read.
     */
    public static function markAllAsRead(int $userId): int
    {
        return self::forUser($userId)
            ->unread()
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /**
     * Delete all user notifications older than given days.
     */
    public static function deleteOlderThan(int $userId, int $days = 30): int
    {
        $date = now()->subDays($days);
        
        return self::forUser($userId)
            ->olderThan($date)
            ->delete();
    }

    /**
     * Get the referenced model instance.
     */
    public function getReference(): ?Model
    {
        if (!$this->reference_type || !$this->reference_id) {
            return null;
        }

        try {
            return $this->reference_type::find($this->reference_id);
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Check if notification is for a specific type.
     */
    public function isType(string $type): bool
    {
        return $this->type === $type;
    }

    /**
     * Check if notification is read.
     */
    public function isRead(): bool
    {
        return $this->is_read;
    }

    /**
     * Check if notification is unread.
     */
    public function isUnread(): bool
    {
        return !$this->is_read;
    }

    /**
     * Create a notification for a user.
     */
    public static function createForUser(
        int $userId,
        string $title,
        string $message,
        array $data = [],
        ?string $type = null,
        ?string $url = null,
        ?int $referenceId = null,
        ?string $referenceType = null,
        ?int $createdBy = null
    ): self {
        return self::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'data' => $data,
            'type' => $type ?? $data['type'] ?? 'general',
            'url' => $url ?? $data['url'] ?? null,
            'reference_id' => $referenceId ?? $data['reference_id'] ?? null,
            'reference_type' => $referenceType ?? $data['reference_type'] ?? null,
            'created_by' => $createdBy ?? auth()->id(),
            'is_read' => false,
        ]);
    }

    /**
     * Create notifications for multiple users.
     */
    public static function createForUsers(
        array $userIds,
        string $title,
        string $message,
        array $data = [],
        ?string $type = null,
        ?string $url = null,
        ?int $referenceId = null,
        ?string $referenceType = null,
        ?int $createdBy = null
    ): void {
        foreach ($userIds as $userId) {
            self::createForUser(
                $userId,
                $title,
                $message,
                $data,
                $type,
                $url,
                $referenceId,
                $referenceType,
                $createdBy
            );
        }
    }

    /**
     * Create notifications for users with specific roles.
     */
    public static function createForRoles(
        array $roles,
        string $title,
        string $message,
        array $data = [],
        ?string $type = null,
        ?string $url = null,
        ?int $referenceId = null,
        ?string $referenceType = null,
        ?int $createdBy = null
    ): void {
        $users = User::whereIn('role', $roles)->get();
        
        foreach ($users as $user) {
            self::createForUser(
                $user->id,
                $title,
                $message,
                $data,
                $type,
                $url,
                $referenceId,
                $referenceType,
                $createdBy
            );
        }
    }
}