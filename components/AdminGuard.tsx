'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldAlert, Loader2, LogOut } from 'lucide-react';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
    const [status, setStatus] = useState<'loading' | 'unauthorized' | 'authorized'>('loading');
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/auth/login?redirect=/admin');
                return;
            }

            setUserEmail(user.email || null);

            // Check if email is in the allowed list
            const allowedEmailsStr = process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'admin@admin.com';
            const allowedEmails = allowedEmailsStr.split(',').map(e => e.trim().toLowerCase());

            console.log('Current User Email:', user.email);
            console.log('Allowed Admin Emails:', allowedEmails);

            if (allowedEmails.includes(user.email?.toLowerCase() || '')) {
                setStatus('authorized');
            } else {
                setStatus('unauthorized');
            }
        };

        checkUser();
    }, [router, supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/auth/login');
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    if (status === 'unauthorized') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full bg-white dark:bg-zinc-900 p-12 rounded-[3rem] shadow-2xl border border-red-100 dark:border-red-900/20 text-center"
                >
                    <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 rounded-full flex items-center justify-center mx-auto mb-8 text-red-500">
                        <ShieldAlert size={40} />
                    </div>
                    <h2 className="text-2xl font-black mb-4">Truy cập bị từ chối</h2>
                    <p className="text-zinc-500 mb-8 text-sm">
                        Tài khoản ({userEmail}) không có quyền quản trị.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 text-white rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        Quay lại trang chủ
                    </button>
                    <button
                        onClick={handleSignOut}
                        className="mt-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs font-bold"
                    >
                        Đổi tài khoản đăng nhập
                    </button>
                </motion.div>
            </div>
        );
    }

    return <>{children}</>;
}
