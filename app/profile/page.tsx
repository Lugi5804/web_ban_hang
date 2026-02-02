'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, User, Mail, Calendar, ChevronRight, ShoppingBag } from 'lucide-react';
import supabase from '@/lib/supabase/client';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

interface Order {
    id: number;
    created_at: string;
    total_amount: number;
    status: string;
    items: any[];
}

export default function ProfilePage() {
    const { t } = useTranslation();
    const [user, setUser] = useState<any>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                // Fetch orders from backend
                try {
                    const res = await fetch(`/api/orders?email=${user.email}`);
                    if (res.ok) {
                        const data = await res.json();
                        setOrders(data);
                    }
                } catch (err) {
                    console.error("Failed to fetch orders", err);
                }
            }
            setLoading(false);
        }
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-zinc-500">{t('loading', 'Đang tải...')}</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold mb-4">{t('please_login', 'Vui lòng đăng nhập')}</h2>
                <Link href="/auth/login">
                    <button className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold">{t('login_now', 'Đăng nhập ngay')}</button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12 max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Sidebar - User Info */}
                <div className="lg:col-span-1 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] shadow-xl border border-zinc-100 dark:border-zinc-800 text-center"
                    >
                        <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <User className="text-blue-600" size={48} />
                        </div>
                        <h1 className="text-2xl font-black mb-2">{user.user_metadata?.full_name || t('user', 'Người dùng')}</h1>
                        <p className="text-zinc-500 text-sm mb-6 flex items-center justify-center gap-2">
                            <Mail size={14} /> {user.email}
                        </p>
                        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-center gap-8">
                            <div className="text-center">
                                <p className="text-2xl font-black text-blue-600">{orders.length}</p>
                                <p className="text-[10px] font-bold uppercase text-zinc-400">{t('orders', 'Đơn hàng')}</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Main Content - Order History */}
                <div className="lg:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h2 className="text-3xl font-black mb-8 flex items-center gap-4">
                            <Package className="text-blue-600" /> {t('order_history')}
                        </h2>

                        {orders.length === 0 ? (
                            <div className="bg-zinc-50 dark:bg-zinc-900/50 p-12 rounded-[2.5rem] text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800">
                                <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <ShoppingBag className="text-zinc-300" size={32} />
                                </div>
                                <p className="text-zinc-500 mb-6 font-medium">{t('no_orders', 'Bạn chưa có đơn hàng nào.')}</p>
                                <Link href="/products">
                                    <button className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold text-sm shadow-lg">{t('continue_shopping', 'Tiếp tục mua sắm')}</button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map((order) => (
                                    <motion.div
                                        key={order.id}
                                        whileHover={{ scale: 1.01 }}
                                        className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center">
                                                <Package className="text-zinc-400" size={24} />
                                            </div>
                                            <div>
                                                <p className="font-bold">{t('order', 'Đơn hàng')} #{order.id}</p>
                                                <p className="text-xs text-zinc-500 flex items-center gap-1">
                                                    <Calendar size={12} /> {new Date(order.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-blue-600">{order.total_amount.toLocaleString()}đ</p>
                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                {order.status}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
