'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, User, Mail, Calendar, ChevronRight, ShoppingBag, Plus } from 'lucide-react';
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

interface UserData {
    full_name: string;
    email: string;
    phone?: string;
    billing_address?: string;
    avatar_url?: string;
}

export default function ProfilePage() {
    const { t } = useTranslation();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<UserData | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                // Fetch orders from backend
                try {
                    const orderRes = await fetch(`/api/orders?email=${user.email}`);
                    if (orderRes.ok) setOrders(await orderRes.json());

                    const profileRes = await fetch(`/api/profile?email=${user.email}`);
                    if (profileRes.ok) setProfile(await profileRes.json());
                    else {
                        // Fallback to supabase data if not in our db yet
                        setProfile({
                            email: user.email!,
                            full_name: user.user_metadata?.full_name || 'User',
                            avatar_url: user.user_metadata?.avatar_url
                        });
                    }
                } catch (err) {
                    console.error("Failed to fetch data", err);
                }
            }
            setLoading(false);
        }
        loadData();
    }, []);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // Validation
        if (!file.type.startsWith('image/')) {
            alert("Vui lòng chọn tệp hình ảnh (jpg, png, webp, ...)");
            return;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB limit for Base64 storage
            alert("Dung lượng ảnh quá lớn! Vui lòng chọn ảnh dưới 10MB để đảm bảo hệ thống hoạt động ổn định.");
            return;
        }

        setUploading(true);
        try {
            const base64Data = await fileToBase64(file);
            setProfile(prev => prev ? ({ ...prev, avatar_url: base64Data }) : null);

            await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, avatar_url: base64Data })
            });

            alert("Đã cập nhật ảnh đại diện!");
        } catch (err: any) {
            console.error("Upload error:", err);
            alert(`Lỗi khi xử lý ảnh: ${err.message}`);
        } finally {
            setUploading(false);
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile || !user) return;

        setLoading(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: user.email,
                    full_name: profile.full_name,
                    phone: profile.phone,
                    billing_address: profile.billing_address
                })
            });
            if (res.ok) {
                setIsEditing(false);
                alert("Đã cập nhật thông tin");
            }
        } catch (err) {
            console.error("Save error:", err);
            alert("Lỗi khi lưu thông tin");
        } finally {
            setLoading(false);
        }
    };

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
                        <div className="relative group w-24 h-24 mx-auto mb-6">
                            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center overflow-hidden border-4 border-white dark:border-zinc-800 shadow-lg">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="text-blue-600" size={48} />
                                )}
                            </div>
                            <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl cursor-pointer">
                                <Plus className="text-white" size={24} />
                                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
                            </label>
                            {uploading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-black/60 rounded-3xl">
                                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>
                        <h1 className="text-2xl font-black mb-2">{profile?.full_name || t('user', 'Người dùng')}</h1>
                        <p className="text-zinc-500 text-sm mb-6 flex items-center justify-center gap-2">
                            <Mail size={14} /> {user.email}
                        </p>
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className="w-full py-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-sm font-bold hover:bg-blue-600 hover:text-white transition-all"
                        >
                            {isEditing ? 'Hủy chỉnh sửa' : 'Chỉnh sửa hồ sơ'}
                        </button>
                        <div className="pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-center gap-8">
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
                        {isEditing ? (
                            <div className="bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] shadow-xl border border-zinc-100 dark:border-zinc-800">
                                <h2 className="text-3xl font-black mb-8 flex items-center gap-4">
                                    <User className="text-blue-600" /> Cập nhật thông tin
                                </h2>
                                <form onSubmit={handleSaveProfile} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Họ tên</label>
                                            <input
                                                required
                                                className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                                                value={profile?.full_name || ''}
                                                onChange={e => setProfile(prev => prev ? ({ ...prev, full_name: e.target.value }) : null)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Số điện thoại</label>
                                            <input
                                                className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                                                value={profile?.phone || ''}
                                                onChange={e => setProfile(prev => prev ? ({ ...prev, phone: e.target.value }) : null)}
                                                placeholder="VD: 0987..."
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Địa chỉ thanh toán</label>
                                        <textarea
                                            className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-24"
                                            value={profile?.billing_address || ''}
                                            onChange={e => setProfile(prev => prev ? ({ ...prev, billing_address: e.target.value }) : null)}
                                            placeholder="VD: 123 Đường..."
                                        />
                                    </div>
                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="submit"
                                            className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200 dark:shadow-blue-900/20 hover:bg-blue-700 transition"
                                            disabled={loading}
                                        >
                                            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : (
                            <>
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
                            </>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
