import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors } = useForm({
        password: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/user/confirm-password', {
            onSuccess: () => {
                // ✅ Password confirm hone ke baad wapis page par redirect ho jayega
                // Agar aapko manually redirect karna hai:
                window.location.href = '/settings/security';
            },
        });
    };

    return (
        <>
            <Head title="Confirm password" />
            
            <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
                <div className="w-full max-w-md space-y-8">
                    <div>
                        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                            Confirm Password
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600">
                            This is a secure area. Please confirm your password before continuing.
                        </p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={submit}>
                        <div className="space-y-4 rounded-md shadow-sm">
                            <div>
                                <label htmlFor="password" className="sr-only">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="relative block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-500 focus:z-10 focus:border-[#00AEEF] focus:outline-none focus:ring-[#00AEEF] sm:text-sm"
                                    placeholder="Enter your password"
                                />
                                {errors.password && (
                                    <div className="mt-2 text-sm text-red-600">
                                        {errors.password}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="group relative flex w-full justify-center rounded-md border border-transparent bg-[#00AEEF] px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    'Confirm password'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

ConfirmPassword.layout = (page: any) => page;