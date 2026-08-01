<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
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

        $notifications = Notification::where('user_id', $userId)
            ->latest()
            ->paginate(15);

        return Inertia::render('sales/notifications', [
            'notifications' => $notifications,
            'unreadCount' => $this->notificationService->getUnreadCount($userId),
        ]);
    }

    public function markAsRead(Notification $notification)
    {
        if ($notification->user_id !== auth()->id()) {
            abort(403);
        }

        $notification->markAsRead();

        return redirect()->back()->with('success', 'Notification marked as read.');
    }

    public function markAllRead()
    {
        $this->notificationService->markAllAsRead(auth()->id());

        return redirect()->back()->with('success', 'All notifications marked as read.');
    }

    public function destroy(Notification $notification)
    {
        if ($notification->user_id !== auth()->id()) {
            abort(403);
        }

        $notification->delete();

        return redirect()->back()->with('success', 'Notification deleted.');
    }

    public function destroyAll()
    {
        $this->notificationService->deleteAll(auth()->id());

        return redirect()->back()->with('success', 'All notifications deleted.');
    }

    /**
     * Get unread notifications for header dropdown
     */
    public function getUnread()
    {
        $userId = auth()->id();

        $notifications = $this->notificationService->getUnreadNotifications($userId);
        $count = $this->notificationService->getUnreadCount($userId);

        return response()->json([
            'notifications' => $notifications,
            'count' => $count,
        ]);
    }
}
