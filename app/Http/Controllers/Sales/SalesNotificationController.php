<?php

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SalesNotificationController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Display a listing of notifications.
     */
    public function index(Request $request): Response
    {
        $userId = auth()->id();
        $status = $request->status;
        $type = $request->type;

        $query = Notification::where('user_id', $userId);

        // Filter by status
        if ($status === 'unread') {
            $query->where('is_read', false);
        } elseif ($status === 'read') {
            $query->where('is_read', true);
        }

        // Filter by type
        if ($type) {
            $query->where('type', $type);
        }

        $notifications = $query->latest()->paginate($request->per_page ?? 15);
        $unreadCount = $this->notificationService->getUnreadCount($userId);
        
        // Get all available types for filter
        $types = Notification::where('user_id', $userId)
            ->select('type')
            ->distinct()
            ->pluck('type')
            ->toArray();

        return Inertia::render('sales/notifications', [
            'notifications' => $notifications,
            'unreadCount' => $unreadCount,
            'types' => $types,
            'filters' => $request->only(['per_page', 'status', 'type']),
        ]);
    }

    /**
     * Mark a notification as read.
     */
    public function markAsRead(Notification $notification)
    {
        try {
            // Security: Check if notification belongs to the user
            if ($notification->user_id !== auth()->id()) {
                if (request()->wantsJson()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Unauthorized.',
                    ], 403);
                }
                abort(403);
            }

            // Check if already read
            if ($notification->is_read) {
                if (request()->wantsJson()) {
                    return response()->json([
                        'success' => true,
                        'message' => 'Notification already read.',
                        'unreadCount' => $this->notificationService->getUnreadCount(auth()->id()),
                    ]);
                }
                return redirect()->back()->with('info', 'Notification already read.');
            }

            $notification->markAsRead();
            $unreadCount = $this->notificationService->getUnreadCount(auth()->id());

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Notification marked as read.',
                    'unreadCount' => $unreadCount,
                    'notification' => [
                        'id' => $notification->id,
                        'is_read' => true,
                        'read_at' => $notification->read_at,
                    ],
                ]);
            }

            return redirect()->back()->with('success', 'Notification marked as read.');

        } catch (\Exception $e) {
            \Log::error('Failed to mark notification as read: ' . $e->getMessage(), [
                'notification_id' => $notification->id,
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to mark notification as read: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to mark notification as read.');
        }
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllRead()
    {
        try {
            $userId = auth()->id();
            $updatedCount = $this->notificationService->markAllAsRead($userId);
            $unreadCount = $this->notificationService->getUnreadCount($userId);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => "{$updatedCount} notification(s) marked as read.",
                    'unreadCount' => $unreadCount,
                ]);
            }

            return redirect()->back()->with('success', "{$updatedCount} notification(s) marked as read.");

        } catch (\Exception $e) {
            \Log::error('Failed to mark all notifications as read: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to mark all notifications as read: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to mark all notifications as read.');
        }
    }

    /**
     * Mark all notifications as unread.
     */
    public function markAllUnread()
    {
        try {
            $userId = auth()->id();
            $updatedCount = $this->notificationService->markAllAsUnread($userId);
            $unreadCount = $this->notificationService->getUnreadCount($userId);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => "{$updatedCount} notification(s) marked as unread.",
                    'unreadCount' => $unreadCount,
                ]);
            }

            return redirect()->back()->with('success', "{$updatedCount} notification(s) marked as unread.");

        } catch (\Exception $e) {
            \Log::error('Failed to mark all notifications as unread: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to mark all notifications as unread: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to mark all notifications as unread.');
        }
    }

    /**
     * Remove the specified notification.
     */
    public function destroy(Notification $notification)
    {
        try {
            // Security: Check if notification belongs to the user
            if ($notification->user_id !== auth()->id()) {
                if (request()->wantsJson()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Unauthorized.',
                    ], 403);
                }
                abort(403);
            }

            $notification->delete();
            $unreadCount = $this->notificationService->getUnreadCount(auth()->id());

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Notification deleted.',
                    'unreadCount' => $unreadCount,
                ]);
            }

            return redirect()->back()->with('success', 'Notification deleted.');

        } catch (\Exception $e) {
            \Log::error('Failed to delete notification: ' . $e->getMessage(), [
                'notification_id' => $notification->id,
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to delete notification: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to delete notification.');
        }
    }

    /**
     * Delete all notifications for the authenticated user.
     */
    public function destroyAll()
    {
        try {
            $userId = auth()->id();
            $deletedCount = $this->notificationService->deleteAll($userId);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => "{$deletedCount} notification(s) deleted.",
                    'unreadCount' => 0,
                ]);
            }

            return redirect()->back()->with('success', "{$deletedCount} notification(s) deleted.");

        } catch (\Exception $e) {
            \Log::error('Failed to delete all notifications: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to delete all notifications: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to delete all notifications.');
        }
    }

    /**
     * Delete all read notifications for the authenticated user.
     */
    public function destroyRead()
    {
        try {
            $userId = auth()->id();
            $deletedCount = Notification::where('user_id', $userId)
                ->where('is_read', true)
                ->delete();

            $unreadCount = $this->notificationService->getUnreadCount($userId);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => "{$deletedCount} read notification(s) deleted.",
                    'unreadCount' => $unreadCount,
                ]);
            }

            return redirect()->back()->with('success', "{$deletedCount} read notification(s) deleted.");

        } catch (\Exception $e) {
            \Log::error('Failed to delete read notifications: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            if (request()->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to delete read notifications: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->back()->with('error', 'Failed to delete read notifications.');
        }
    }

    /**
     * Get unread notifications for header dropdown (API).
     */
    public function getUnread()
    {
        try {
            $userId = auth()->id();
            $notifications = $this->notificationService->getUnreadNotifications($userId, 10);
            $count = $this->notificationService->getUnreadCount($userId);

            // Format notifications for dropdown
            $formattedNotifications = array_map(function($notification) {
                return [
                    'id' => $notification['id'],
                    'title' => $notification['title'],
                    'message' => $notification['message'],
                    'type' => $notification['type'],
                    'icon' => $notification['icon'] ?? $this->getIconForType($notification['type']),
                    'color' => $notification['color'] ?? $this->getColorForType($notification['type']),
                    'time_ago' => $notification['time_ago'] ?? 'Just now',
                    'url' => $notification['url'] ?? null,
                    'data' => $notification['data'] ?? [],
                    'created_at' => $notification['created_at'] ?? now(),
                ];
            }, $notifications);

            return response()->json([
                'success' => true,
                'notifications' => $formattedNotifications,
                'count' => $count,
                'has_unread' => $count > 0,
            ]);

        } catch (\Exception $e) {
            \Log::error('Failed to get unread notifications: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to get unread notifications: ' . $e->getMessage(),
                'notifications' => [],
                'count' => 0,
            ], 500);
        }
    }

    /**
     * Get notification statistics for the authenticated user.
     */
    public function getStats()
    {
        try {
            $userId = auth()->id();
            $stats = $this->notificationService->getStats($userId);

            return response()->json([
                'success' => true,
                'stats' => $stats,
            ]);

        } catch (\Exception $e) {
            \Log::error('Failed to get notification stats: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to get notification stats: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get paginated notifications for the authenticated user.
     */
    public function getPaginated(Request $request)
    {
        try {
            $userId = auth()->id();
            $perPage = $request->per_page ?? 15;
            $type = $request->type;
            $status = $request->status;
            $search = $request->search;

            $query = Notification::where('user_id', $userId);

            if ($type) {
                $query->where('type', $type);
            }

            if ($status === 'unread') {
                $query->where('is_read', false);
            } elseif ($status === 'read') {
                $query->where('is_read', true);
            }

            if ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'LIKE', "%{$search}%")
                      ->orWhere('message', 'LIKE', "%{$search}%");
                });
            }

            $notifications = $query->latest()->paginate($perPage);
            $unreadCount = $this->notificationService->getUnreadCount($userId);

            return response()->json([
                'success' => true,
                'notifications' => $notifications,
                'unreadCount' => $unreadCount,
            ]);

        } catch (\Exception $e) {
            \Log::error('Failed to get paginated notifications: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to get notifications: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get notification types for filtering.
     */
    public function getTypes()
    {
        try {
            $userId = auth()->id();
            $types = Notification::where('user_id', $userId)
                ->select('type')
                ->distinct()
                ->pluck('type')
                ->toArray();

            // Format types with labels
            $formattedTypes = array_map(function($type) {
                return [
                    'value' => $type,
                    'label' => ucfirst(str_replace('_', ' ', $type)),
                ];
            }, $types);

            return response()->json([
                'success' => true,
                'types' => $formattedTypes,
            ]);

        } catch (\Exception $e) {
            \Log::error('Failed to get notification types: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to get notification types: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get icon for notification type.
     */
    private function getIconForType(string $type): string
    {
        $icons = [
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
        ];

        return $icons[$type] ?? '🔔';
    }

    /**
     * Get color for notification type.
     */
    private function getColorForType(string $type): string
    {
        $colors = [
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
        ];

        return $colors[$type] ?? '#64748b';
    }
}