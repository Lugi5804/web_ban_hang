'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Mail, Lock, UserPlus, Loader2, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClient();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            console.log('Attempting registration for:', email);
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (signUpError) {
                console.error('Registration Error:', signUpError);
                setError(signUpError.message);
            } else if (data.user && data.user.identities?.length === 0) {
                console.warn('User already exists in Supabase Auth');
                setError('Email này đã được đăng ký.');
            } else {
                console.log('Registration Success:', data);
                setMessage('Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...');
                // Clear inputs
                setEmail('');
                setPassword('');
                setTimeout(() => {
                    router.push('/auth/login');
                }, 2000);
            }
        } catch (err: any) {
            console.error('Unexpected Registration Error:', err);
            setError('Đã xảy ra lỗi. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-[3rem] border border-zinc-100 dark:border-zinc-800 p-12 shadow-2xl relative overflow-hidden"
            >
                {/* Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -ml-16 -mb-16" />

                <div className="text-center mb-10 relative">
                    <h2 className="text-3xl font-black mb-2">Tạo tài khoản mới</h2>
                    <p className="text-zinc-500 text-sm">Tham gia cùng Luongxeom Shop ngay hôm nay</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-6 relative">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/20 rounded-xl text-center">
                            {error}
                        </div>
                    )}
                    {message && (
                        <div className="p-3 text-sm text-green-500 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/20 rounded-xl text-center">
                            {message}
                        </div>
                    )}
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase text-zinc-500 ml-4">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input
                                type="email"
                                placeholder="email@example.com"
                                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl px-14 py-4 focus:ring-2 focus:ring-blue-600 transition-all font-medium"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-4">
                            <label className="text-xs font-black uppercase text-zinc-500">Mật khẩu</label>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-2xl px-14 py-4 focus:ring-2 focus:ring-blue-600 transition-all font-medium"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <><UserPlus size={20} /> Đăng ký</>}
                    </button>
                </form>

                <div className="mt-10 pt-10 border-t border-zinc-100 dark:border-zinc-800 text-center relative">
                    <p className="mt-8 text-sm text-zinc-500">
                        Đã có tài khoản? <Link href="/auth/login" className="text-blue-600 font-black hover:underline">Đăng nhập</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
