<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Support\Facades\Auth;

class AuthenticatedSessionController extends Controller
{
    // ... other methods

    public function store(LoginRequest $request)
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = Auth::user();

        // ✅ Role-based redirect
        $redirectTo = $this->getDashboardRoute($user);

        return redirect()->intended($redirectTo);
    }

    protected function getDashboardRoute($user)
    {
        return match ($user->role) {
            'admin' => '/admin/dashboard',
            'sales_agent' => '/sales/dashboard',
            'dispatcher' => '/dispatch/dashboard',
            'uship_agent' => '/uship/dashboard',
            default => '/dashboard',
        };
    }
}
