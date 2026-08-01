<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Send notification to a specific user.
     */
    public function sendToUser(int $userId, string $title, string $message, array $data = []): void
    {
        try {
            $notification = Notification::create([
                'user_id' => $userId,
                'title' => $title,
                'message' => $message,
                'type' => $data['type'] ?? 'general',
                'reference_id' => $data['reference_id'] ?? null,
                'reference_type' => $data['reference_type'] ?? null,
                'url' => $data['url'] ?? null,
                'created_by' => $data['created_by'] ?? auth()->id(),
                'data' => $data,
                'is_read' => false,
                'read_at' => null,
            ]);

            // ✅ Broadcast only if event exists
            if (class_exists('App\Events\NewNotification')) {
                try {
                    broadcast(new \App\Events\NewNotification($userId, $notification))->toOthers();
                } catch (\Exception $e) {
                    Log::warning('Broadcast failed: ' . $e->getMessage(), [
                        'user_id' => $userId,
                        'notification_id' => $notification->id,
                    ]);
                }
            }

            Log::info('Notification sent to user: ' . $userId, [
                'title' => $title,
                'type' => $data['type'] ?? 'general',
                'notification_id' => $notification->id,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to send notification to user: ' . $userId, [
                'error' => $e->getMessage(),
                'title' => $title,
                'data' => $data,
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

    /**
     * Send notification to multiple users.
     */
    public function sendToUsers(array $userIds, string $title, string $message, array $data = []): void
    {
        foreach ($userIds as $userId) {
            $this->sendToUser($userId, $title, $message, $data);
        }
    }

    /**
     * Send notification to users with specific roles.
     */
    public function sendToRoles(array $roles, string $title, string $message, array $data = []): void
    {
        try {
            $users = User::whereIn('role', $roles)->get();

            if ($users->isEmpty()) {
                Log::warning('No users found for roles: ' . implode(', ', $roles));
                return;
            }

            foreach ($users as $user) {
                $this->sendToUser($user->id, $title, $message, $data);
            }

            Log::info('Notification sent to roles', [
                'roles' => $roles,
                'user_count' => $users->count(),
                'title' => $title,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to send notification to roles: ' . implode(', ', $roles), [
                'error' => $e->getMessage(),
                'title' => $title,
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

    /**
     * Send notification to all users except specific ones.
     */
    public function sendToAllExcept(array $excludeUserIds, string $title, string $message, array $data = []): void
    {
        try {
            $users = User::whereNotIn('id', $excludeUserIds)->get();

            if ($users->isEmpty()) {
                Log::warning('No users found to send notification');
                return;
            }

            foreach ($users as $user) {
                $this->sendToUser($user->id, $title, $message, $data);
            }

            Log::info('Notification sent to all users except', [
                'excluded_count' => count($excludeUserIds),
                'user_count' => $users->count(),
                'title' => $title,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to send notification to all except: ' . $e->getMessage(), [
                'exclude_user_ids' => $excludeUserIds,
                'title' => $title,
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

    /**
     * Send notification to all admins.
     */
    public function sendToAdmins(string $title, string $message, array $data = []): void
    {
        $this->sendToRoles(['admin'], $title, $message, $data);
    }

    /**
     * Send notification to all dispatchers.
     */
    public function sendToDispatchers(string $title, string $message, array $data = []): void
    {
        $this->sendToRoles(['dispatcher'], $title, $message, $data);
    }

    /**
     * Send notification to all sales agents.
     */
    public function sendToSalesAgents(string $title, string $message, array $data = []): void
    {
        $this->sendToRoles(['sales_agent'], $title, $message, $data);
    }

    /**
     * Send notification to all uship agents.
     */
    public function sendToUshipAgents(string $title, string $message, array $data = []): void
    {
        $this->sendToRoles(['uship_agent'], $title, $message, $data);
    }

    /**
     * Get unread notifications for a user.
     */
    public function getUnreadNotifications(int $userId, int $limit = 10): array
    {
        try {
            return Notification::forUser($userId)
                ->unread()
                ->latest()
                ->limit($limit)
                ->get()
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to get unread notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return [];
        }
    }

    /**
     * Get all notifications for a user.
     */
    public function getUserNotifications(int $userId, int $limit = 20): array
    {
        try {
            return Notification::forUser($userId)
                ->latest()
                ->limit($limit)
                ->get()
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to get user notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return [];
        }
    }

    /**
     * Get unread count for a user.
     */
    public function getUnreadCount(int $userId): int
    {
        try {
            return Notification::forUser($userId)
                ->unread()
                ->count();
        } catch (\Exception $e) {
            Log::error('Failed to get unread count: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return 0;
        }
    }

    /**
     * Get notifications by type for a user.
     */
    public function getNotificationsByType(int $userId, string $type, int $limit = 20): array
    {
        try {
            return Notification::forUser($userId)
                ->type($type)
                ->latest()
                ->limit($limit)
                ->get()
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to get notifications by type: ' . $e->getMessage(), [
                'user_id' => $userId,
                'type' => $type,
            ]);
            return [];
        }
    }

    /**
     * Mark a specific notification as read.
     */
    public function markAsRead(int $notificationId, int $userId): bool
    {
        try {
            $notification = Notification::forUser($userId)
                ->where('id', $notificationId)
                ->first();

            if (!$notification) {
                Log::warning('Notification not found for mark as read', [
                    'notification_id' => $notificationId,
                    'user_id' => $userId,
                ]);
                return false;
            }

            $notification->markAsRead();
            return true;

        } catch (\Exception $e) {
            Log::error('Failed to mark notification as read: ' . $e->getMessage(), [
                'notification_id' => $notificationId,
                'user_id' => $userId,
            ]);
            return false;
        }
    }

    /**
     * Mark all notifications as read for a user.
     */
    public function markAllAsRead(int $userId): int
    {
        try {
            return Notification::forUser($userId)
                ->unread()
                ->update([
                    'is_read' => true,
                    'read_at' => now(),
                ]);
        } catch (\Exception $e) {
            Log::error('Failed to mark all as read: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return 0;
        }
    }

    /**
     * Mark all notifications as unread for a user.
     */
    public function markAllAsUnread(int $userId): int
    {
        try {
            return Notification::forUser($userId)
                ->read()
                ->update([
                    'is_read' => false,
                    'read_at' => null,
                ]);
        } catch (\Exception $e) {
            Log::error('Failed to mark all as unread: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return 0;
        }
    }

    /**
     * Delete a specific notification.
     */
    public function deleteNotification(int $notificationId, int $userId): bool
    {
        try {
            $notification = Notification::forUser($userId)
                ->where('id', $notificationId)
                ->first();

            if (!$notification) {
                Log::warning('Notification not found for delete', [
                    'notification_id' => $notificationId,
                    'user_id' => $userId,
                ]);
                return false;
            }

            return (bool) $notification->delete();

        } catch (\Exception $e) {
            Log::error('Failed to delete notification: ' . $e->getMessage(), [
                'notification_id' => $notificationId,
                'user_id' => $userId,
            ]);
            return false;
        }
    }

    /**
     * Delete all notifications for a user.
     */
    public function deleteAll(int $userId): int
    {
        try {
            return Notification::forUser($userId)->delete();
        } catch (\Exception $e) {
            Log::error('Failed to delete all notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return 0;
        }
    }

    /**
     * Delete all read notifications for a user.
     */
    public function deleteRead(int $userId): int
    {
        try {
            return Notification::forUser($userId)
                ->read()
                ->delete();
        } catch (\Exception $e) {
            Log::error('Failed to delete read notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return 0;
        }
    }

    /**
     * Delete notifications older than given days.
     */
    public function deleteOlderThan(int $userId, int $days = 30): int
    {
        try {
            return Notification::forUser($userId)
                ->olderThan(now()->subDays($days))
                ->delete();
        } catch (\Exception $e) {
            Log::error('Failed to delete older notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
                'days' => $days,
            ]);
            return 0;
        }
    }

    /**
     * Get notification details with formatted data.
     */
    public function getFormattedNotification(Notification $notification): array
    {
        try {
            return [
                'id' => $notification->id,
                'title' => $notification->title,
                'message' => $notification->message,
                'type' => $notification->type,
                'type_label' => $notification->type_label,
                'is_read' => $notification->is_read,
                'time_ago' => $notification->time_ago,
                'icon' => $notification->icon,
                'color' => $notification->color,
                'url' => $notification->full_url,
                'data' => $notification->data,
                'created_at' => $notification->created_at,
            ];
        } catch (\Exception $e) {
            Log::error('Failed to format notification: ' . $e->getMessage(), [
                'notification_id' => $notification->id,
            ]);
            return [];
        }
    }

    /**
     * Send bulk notifications from an array of data.
     */
    public function sendBulk(array $notifications): void
    {
        foreach ($notifications as $notification) {
            $this->sendToUser(
                $notification['user_id'],
                $notification['title'],
                $notification['message'],
                $notification['data'] ?? []
            );
        }
    }

    /**
     * Get notification statistics for a user.
     */
    public function getStats(int $userId): array
    {
        try {
            $total = Notification::forUser($userId)->count();
            $unread = $this->getUnreadCount($userId);
            $read = $total - $unread;

            return [
                'total' => $total,
                'unread' => $unread,
                'read' => $read,
                'types' => Notification::forUser($userId)
                    ->select('type')
                    ->selectRaw('count(*) as count')
                    ->groupBy('type')
                    ->get()
                    ->pluck('count', 'type')
                    ->toArray(),
            ];
        } catch (\Exception $e) {
            Log::error('Failed to get notification stats: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return [
                'total' => 0,
                'unread' => 0,
                'read' => 0,
                'types' => [],
            ];
        }
    }

    /**
     * Send real-time notification via WebSocket.
     */
    public function sendRealTime(int $userId, array $data): void
    {
        try {
            if (class_exists('App\Events\NewNotification')) {
                broadcast(new \App\Events\NewNotification($userId, $data))->toOthers();
            }
        } catch (\Exception $e) {
            Log::warning('Failed to send real-time notification: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
        }
    }

    /**
     * Check if user has unread notifications.
     */
    public function hasUnread(int $userId): bool
    {
        return $this->getUnreadCount($userId) > 0;
    }

    /**
     * Get latest notifications with pagination.
     */
    public function getPaginated(int $userId, int $perPage = 15)
    {
        try {
            return Notification::forUser($userId)
                ->latest()
                ->paginate($perPage);
        } catch (\Exception $e) {
            Log::error('Failed to get paginated notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return null;
        }
    }

    /**
     * Search notifications for a user.
     */
    public function search(int $userId, string $query, int $limit = 20): array
    {
        try {
            return Notification::forUser($userId)
                ->where(function ($q) use ($query) {
                    $q->where('title', 'LIKE', "%{$query}%")
                      ->orWhere('message', 'LIKE', "%{$query}%");
                })
                ->latest()
                ->limit($limit)
                ->get()
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to search notifications: ' . $e->getMessage(), [
                'user_id' => $userId,
                'query' => $query,
            ]);
            return [];
        }
    }

    /**
     * Mark notifications as read by type.
     */
    public function markAsReadByType(int $userId, string $type): int
    {
        try {
            return Notification::forUser($userId)
                ->type($type)
                ->unread()
                ->update([
                    'is_read' => true,
                    'read_at' => now(),
                ]);
        } catch (\Exception $e) {
            Log::error('Failed to mark as read by type: ' . $e->getMessage(), [
                'user_id' => $userId,
                'type' => $type,
            ]);
            return 0;
        }
    }

    /**
     * Get unread notifications grouped by type.
     */
    public function getUnreadGroupedByType(int $userId): array
    {
        try {
            return Notification::forUser($userId)
                ->unread()
                ->select('type')
                ->selectRaw('count(*) as count')
                ->groupBy('type')
                ->get()
                ->pluck('count', 'type')
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to get unread grouped by type: ' . $e->getMessage(), [
                'user_id' => $userId,
            ]);
            return [];
        }
    }

    /**
     * Get unread count for multiple users.
     */
    public function getUnreadCounts(array $userIds): array
    {
        try {
            return Notification::whereIn('user_id', $userIds)
                ->where('is_read', false)
                ->select('user_id')
                ->selectRaw('count(*) as count')
                ->groupBy('user_id')
                ->get()
                ->pluck('count', 'user_id')
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Failed to get unread counts: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Clean up old notifications for all users.
     */
    public function cleanUpOldNotifications(int $days = 30): int
    {
        try {
            $date = now()->subDays($days);
            return Notification::where('created_at', '<', $date)
                ->where('is_read', true)
                ->delete();
        } catch (\Exception $e) {
            Log::error('Failed to clean up old notifications: ' . $e->getMessage(), [
                'days' => $days,
            ]);
            return 0;
        }
    }
}