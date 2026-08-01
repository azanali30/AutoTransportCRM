// resources/js/pages/auth/login.tsx
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    Eye, EyeOff, Loader2, MapPin, Navigation, 
    Shield, Clock, Star, Truck, CheckCircle,
    Award, Users, Globe, Zap, ArrowRight 
} from 'lucide-react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [isDark, setIsDark] = useState(true);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        const theme = localStorage.getItem('theme') ||
            (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        setIsDark(theme === 'dark');
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    // Theme-based colors
    const bgColor = isDark ? 'bg-black' : 'bg-gray-50';
    const cardBg = isDark ? 'bg-gray-900/80 backdrop-blur-sm' : 'bg-white/90 backdrop-blur-sm';
    const borderColor = isDark ? 'border-gray-800' : 'border-gray-200';
    const textColor = isDark ? 'text-white' : 'text-gray-900';
    const textMuted = isDark ? 'text-gray-400' : 'text-gray-600';
    const inputBg = isDark ? 'bg-black/50' : 'bg-white';
    const inputBorder = isDark ? 'border-gray-700' : 'border-gray-300';
    const inputText = isDark ? 'text-white' : 'text-gray-900';
    const labelColor = isDark ? 'text-gray-300' : 'text-gray-700';
    const cardShadow = isDark ? 'shadow-2xl shadow-black/50' : 'shadow-2xl shadow-gray-200';

    return (
        <>
            <Head title="Sign In - NexRoute" />

            <div className={`flex min-h-screen w-full ${bgColor} overflow-hidden`}>
                {/* ============ LEFT: PREMIUM BRAND PANEL ============ */}
                <div className="relative hidden lg:flex lg:w-1/2 overflow-hidden">
                    {/* VIP Background with gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0d1b2e] to-[#1a2b4a]">
                        {/* Animated gradient orbs */}
                        <div className="absolute top-20 right-20 w-96 h-96 bg-[#00AEEF]/10 rounded-full blur-3xl animate-pulse" />
                        <div className="absolute bottom-20 left-20 w-80 h-80 bg-[#e8a94c]/10 rounded-full blur-3xl animate-pulse delay-1000" />
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#00AEEF]/5 rounded-full blur-3xl animate-pulse delay-500" />
                    </div>

                    {/* Premium Truck Image with overlay */}
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                            alt="Premium Auto Transport"
                            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628] via-transparent to-[#0a1628]/50" />
                    </div>

                    {/* Content */}
                    <div className="relative z-10 flex flex-col justify-between h-full w-full p-12">
                        {/* VIP Logo */}
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00AEEF]/20 border border-[#00AEEF]/30 backdrop-blur-sm">
                                <Truck className="h-7 w-7 text-[#00AEEF]" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold tracking-tight text-white">
                                    NEX<span className="text-[#00AEEF]">ROUTE</span>
                                </div>
                                <div className="text-[10px] font-semibold tracking-[0.3em] text-white/40">
                                    VIP TRANSPORTATION
                                </div>
                            </div>
                        </div>

                        {/* VIP Hero Content */}
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00AEEF]/10 border border-[#00AEEF]/20 backdrop-blur-sm">
                                    <Star className="h-3.5 w-3.5 text-[#e8a94c] fill-[#e8a94c]" />
                                    <span className="text-xs font-medium text-white/70">Premium Service</span>
                                </div>
                                <h2 className="text-5xl font-bold text-white leading-tight">
                                    Move vehicles
                                    <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00AEEF] to-[#e8a94c]">
                                        like a VIP.
                                    </span>
                                </h2>
                                <p className="text-white/60 text-lg max-w-sm leading-relaxed">
                                    Enterprise-grade auto transport management with real-time tracking,
                                    automated dispatch, and premium carrier network.
                                </p>
                            </div>

                            {/* VIP Features Grid */}
                            <div className="grid grid-cols-2 gap-4 max-w-md">
                                {[
                                    { icon: Shield, label: 'Enterprise Security', color: '#00AEEF' },
                                    { icon: Clock, label: '24/7 Support', color: '#e8a94c' },
                                    { icon: Award, label: 'Premium Carriers', color: '#10b981' },
                                    { icon: Globe, label: 'Nationwide Network', color: '#8b5cf6' },
                                ].map(({ icon: Icon, label, color }, index) => (
                                    <div key={index} className="group flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5 hover:bg-white/10 hover:border-[#00AEEF]/20 transition-all duration-300">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00AEEF]/10 group-hover:scale-110 transition-transform duration-300">
                                            <Icon className="h-4 w-4" style={{ color }} />
                                        </div>
                                        <span className="text-sm text-white/70 group-hover:text-white/90 transition-colors font-medium">
                                            {label}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Trust Badges */}
                            <div className="flex items-center gap-6 pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-[#00AEEF]" />
                                    <span className="text-sm text-white/50">5K+ Active Users</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-[#00AEEF]" />
                                    <span className="text-sm text-white/50">98% Satisfaction</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-[#00AEEF]" />
                                    <span className="text-sm text-white/50">99.9% Uptime</span>
                                </div>
                            </div>
                        </div>

                        <p className="text-sm text-white/30">
                            © {new Date().getFullYear()} NexRoute VIP. All rights reserved.
                        </p>
                    </div>
                </div>

                {/* ============ RIGHT: VIP LOGIN FORM ============ */}
                <div className="flex w-full lg:w-1/2 items-center justify-center p-6 sm:p-10 relative">
                    {/* Background pattern */}
                    <div className="absolute inset-0 opacity-5">
                        <div className="absolute inset-0" style={{
                            backgroundImage: `
                                radial-gradient(circle at 20% 50%, ${isDark ? '#00AEEF' : '#1a2b4a'} 0%, transparent 50%),
                                radial-gradient(circle at 80% 20%, ${isDark ? '#e8a94c' : '#1a2b4a'} 0%, transparent 50%)
                            `,
                        }} />
                    </div>

                    <div className={`${cardBg} ${cardShadow} p-8 sm:p-10 rounded-3xl border ${borderColor} w-full max-w-md relative z-10 backdrop-blur-xl`}>
                        {/* VIP Badge */}
                        <div className="absolute -top-3 right-6">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#00AEEF] to-[#0090CC] text-white text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-[#00AEEF]/30">
                                <Star className="h-3 w-3 fill-white" />
                                VIP Access
                            </span>
                        </div>

                        <div className="text-center mb-8">
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00AEEF]/10 border border-[#00AEEF]/20">
                                    <Truck className="h-6 w-6 text-[#00AEEF]" />
                                </div>
                                <span className={`text-xl font-bold ${textColor}`}>
                                    NEX<span className="text-[#00AEEF]">ROUTE</span>
                                </span>
                            </div>
                            <h1 className={`text-3xl font-bold ${textColor}`}>Welcome Back</h1>
                            <p className={`${textMuted} mt-2 text-sm`}>
                                Sign in to access your premium dashboard
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email Field with Icon */}
                            <div className="space-y-1.5">
                                <label htmlFor="email" className={`block text-sm font-medium ${labelColor}`}>
                                    Email Address
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                                        </svg>
                                    </div>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full rounded-xl border ${errors.email ? 'border-red-500' : inputBorder} ${inputBg} pl-10 pr-4 py-3.5 ${inputText} placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 focus:border-[#00AEEF] transition-all`}
                                        placeholder="your@email.com"
                                        required
                                        autoFocus
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-red-400">{errors.email}</p>
                                )}
                            </div>

                            {/* Password Field with Show/Hide */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="password" className={`block text-sm font-medium ${labelColor}`}>
                                        Password
                                    </label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm text-[#00AEEF] hover:text-[#00AEEF]/80 hover:underline transition-colors font-medium"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                        </svg>
                                    </div>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`w-full rounded-xl border ${errors.password ? 'border-red-500' : inputBorder} ${inputBg} pl-10 pr-12 py-3.5 ${inputText} placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/40 focus:border-[#00AEEF] transition-all`}
                                        placeholder="Enter your password"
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
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-gray-700 bg-gray-900 text-[#00AEEF] focus:ring-[#00AEEF] focus:ring-offset-0 transition-colors"
                                    />
                                    <label htmlFor="remember" className={`text-sm ${textMuted} cursor-pointer hover:text-gray-300 transition-colors`}>
                                        Keep me signed in
                                    </label>
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <Shield className="h-3 w-3" />
                                    <span>256-bit encrypted</span>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl py-3.5 text-white font-semibold text-base transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-[#00AEEF]/30 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none relative overflow-hidden group"
                            >
                                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#00AEEF] via-[#0090CC] to-[#00AEEF] bg-[length:200%_100%] group-hover:bg-[position:100%_0] transition-all duration-500"></span>
                                <span className="relative flex items-center justify-center gap-2">
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </span>
                            </button>

                            {/* Divider */}
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className={`w-full border-t ${borderColor}`} />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className={`${cardBg} px-4 ${textMuted}`}>
                                        Need help?
                                    </span>
                                </div>
                            </div>

                            {/* Help Text */}
                            <p className={`text-center text-sm ${textMuted}`}>
                                Contact your{' '}
                                <span className="text-[#00AEEF] font-medium hover:underline cursor-pointer">
                                    system administrator
                                </span>
                                {' '}to get access or reset your credentials.
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}