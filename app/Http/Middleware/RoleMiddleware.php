<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401, 'Unauthorized');
        }

        // Debug: Log the user's role
        \Log::info('User role: '.$user->role);
        \Log::info('Required roles: '.implode(', ', $roles));

        // Check if user has any of the allowed roles
        if (! in_array($user->role, $roles)) {
            abort(403, 'Unauthorized access. Your role: '.$user->role.'. Required: '.implode(', ', $roles));
        }

        return $next($request);
    }
}
