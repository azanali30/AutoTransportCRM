import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Eye, EyeOff, Loader2, Truck, Shield, Clock, CheckCircle } from 'lucide-react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    const features = [
        { icon: Truck, text: 'Nationwide Auto Transport' },
        { icon: Shield, text: 'Secure & Reliable Service' },
        { icon: Clock, text: 'Real-Time Tracking' },
        { icon: CheckCircle, text: '100% Customer Satisfaction' },
    ];

    return (
        <>
            <Head title="Login" />
            <div className="min-h-screen flex">
                
                {/* ─── Left Side - Hero Section ─── */}
                <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#0a1628] via-[#0d1b2e] to-[#1a2b4a]">
                    {/* Background Pattern */}
                    <div 
                        className="absolute inset-0 opacity-10"
                        style={{
                            backgroundImage: `
                                radial-gradient(circle at 20% 50%, rgba(0,174,239,0.1) 0%, transparent 50%),
                                radial-gradient(circle at 80% 20%, rgba(0,174,239,0.05) 0%, transparent 50%),
                                linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
                            `,
                            backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
                        }}
                    />

                    {/* Glow Effects */}
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#00AEEF] rounded-full blur-3xl opacity-10" />
                    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#00AEEF] rounded-full blur-3xl opacity-5" />

                    {/* Content */}
                    <div className="relative z-10 flex flex-col justify-between w-full h-full p-12">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00AEEF]/10 border border-[#00AEEF]/30 shadow-xl shadow-[#00AEEF]/5">
                                <svg className="h-8 w-8 text-[#00AEEF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 12 L12 4 L20 12 M12 4 L12 20" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M6 12 L6 18 L18 18 L18 12" strokeLinecap="round" strokeLinejoin="round"/>
                                    <circle cx="12" cy="12" r="2" fill="currentColor"/>
                                </svg>
                            </div>
                            <div>
                                <div className="text-2xl font-bold tracking-tight">
                                    <span className="text-white">NEX</span>
                                    <span className="text-[#00AEEF]">ROUTE</span>
                                </div>
                                <div className="text-[10px] font-semibold tracking-[0.25em] text-white/40">
                                    TRANSPORTATION
                                </div>
                            </div>
                        </div>

                        {/* Hero Text */}
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <h1 className="text-5xl font-bold text-white leading-tight">
                                    Welcome Back to
                                    <br />
                                    <span className="text-[#00AEEF]">NexRoute</span>
                                </h1>
                                <p className="text-white/60 text-lg max-w-sm">
                                    Your one-stop solution for auto transport management. Sign in to continue.
                                </p>
                            </div>

                            {/* Features Grid */}
                            <div className="grid grid-cols-2 gap-4 max-w-md">
                                {features.map(({ icon: Icon, text }, index) => (
                                    <div key={index} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5 hover:bg-white/10 transition-all">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00AEEF]/10">
                                            <Icon className="h-4 w-4 text-[#00AEEF]" />
                                        </div>
                                        <span className="text-sm text-white/70 font-medium">{text}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Stats */}
                            <div className="flex gap-8 pt-4 border-t border-white/5">
                                <div>
                                    <div className="text-2xl font-bold text-white">50K+</div>
                                    <div className="text-sm text-white/40">Vehicles Transported</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">98%</div>
                                    <div className="text-sm text-white/40">Satisfaction Rate</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">24/7</div>
                                    <div className="text-sm text-white/40">Customer Support</div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-xs text-white/20">
                            © {new Date().getFullYear()} NexRoute Transportation. All rights reserved.
                        </div>
                    </div>
                </div>

                {/* ─── Right Side - Login Form ─── */}
                <div className="w-full lg:w-1/2 flex items-center justify-center bg-black p-8">
                    <div className="w-full max-w-md space-y-8">
                        {/* Mobile Logo */}
                        <div className="flex flex-col items-center gap-3 lg:hidden">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00AEEF]/10 border border-[#00AEEF]/20">
                                <svg className="h-9 w-9 text-[#00AEEF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 12 L12 4 L20 12 M12 4 L12 20" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M6 12 L6 18 L18 18 L18 12" strokeLinecap="round" strokeLinejoin="round"/>
                                    <circle cx="12" cy="12" r="2" fill="currentColor"/>
                                </svg>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold tracking-tight">
                                    <span className="text-white">NEX</span>
                                    <span className="text-[#00AEEF]">ROUTE</span>
                                </div>
                                <div className="text-[10px] font-semibold tracking-[0.2em] text-white/40">
                                    TRANSPORTATION
                                </div>
                            </div>
                        </div>

                        {/* Form Header */}
                        <div className="space-y-2">
                            <h2 className="text-3xl font-bold text-white">Sign In</h2>
                            <p className="text-gray-400">
                                Enter your credentials to access your account
                            </p>
                        </div>

                        {/* Login Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email Field */}
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-800'} bg-gray-900/50 px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 focus:border-[#00AEEF] transition-all`}
                                        placeholder="your@email.com"
                                        required
                                        autoFocus
                                    />
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                                        </svg>
                                    </div>
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-red-400">{errors.email}</p>
                                )}
                            </div>

                            {/* Password Field */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                                        Password
                                    </label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm text-[#00AEEF] hover:text-[#00AEEF]/80 hover:underline transition-colors"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`w-full rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-800'} bg-gray-900/50 px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 focus:border-[#00AEEF] transition-all pr-12`}
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-sm text-red-400">{errors.password}</p>
                                )}
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="remember"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-700 bg-gray-900 text-[#00AEEF] focus:ring-[#00AEEF] focus:ring-offset-0 transition-colors"
                                />
                                <label htmlFor="remember" className="text-sm text-gray-400 cursor-pointer hover:text-gray-300 transition-colors">
                                    Keep me signed in
                                </label>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl py-3.5 text-white font-semibold text-base transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-[#00AEEF]/25 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none relative overflow-hidden group"
                            >
                                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#00AEEF] to-[#0090CC] group-hover:scale-105 transition-transform duration-200"></span>
                                <span className="relative flex items-center justify-center gap-2">
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        'Sign In'
                                    )}
                                </span>
                            </button>

                            {/* Register Link */}
                            <p className="text-center text-sm text-gray-400">
                                Don't have an account?{' '}
                                <Link
                                    href="/register"
                                    className="text-[#00AEEF] hover:text-[#00AEEF]/80 hover:underline transition-colors font-medium"
                                >
                                    Create one now
                                </Link>
                            </p>
                        </form>

                        {/* Social Login - Optional */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-800"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="bg-black px-4 text-gray-500">Or continue with</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-900/50 px-4 py-3 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:border-gray-700 transition-all"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                                Google
                            </button>
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-900/50 px-4 py-3 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:border-gray-700 transition-all"
                            >
                                <svg className="h-5 w-5" fill="#1877F2" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                                Facebook
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}