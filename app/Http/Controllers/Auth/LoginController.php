<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    public function store(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();

            $user = Auth::user();

            // ✅ Role-based redirect
            return redirect()->intended($this->redirectTo($user));
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ]);
    }

    protected function redirectTo($user)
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
