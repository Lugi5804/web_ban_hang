'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, QrCode, Building2, CreditCard, ChevronRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import supabase from '@/lib/supabase/client';
import { getCart, clearCart } from '@/lib/cart';
import { useTranslation } from 'react-i18next';

export default function Checkout() {
    const { t } = useTranslation();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: ''
    });
    const [config, setConfig] = useState<any>({});

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setFormData(prev => ({
                    ...prev,
                    email: user.email || '',
                    fullName: user.user_metadata?.full_name || ''
                }));
            }
        };
        const fetchConfig = async () => {
            const res = await fetch('/api/config');
            if (res.ok) setConfig(await res.json());
        };
        fetchUser();
        fetchConfig();
        setCartItems(getCart());
    }, []);

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Memoize QR URL to prevent flickering on re-render
    const qrUrl = React.useMemo(() => {
        if (config.qr_url) return config.qr_url;

        const paymentParts = config.payment_info?.split('-').map((s: string) => s.trim()) || [];
        const bankId = paymentParts[0]?.toLowerCase() || 'vcb';
        const accNo = paymentParts[1] || '0001000xxxx';

        return `https://img.vietqr.io/image/${bankId}-${accNo}-compact.png?amount=${totalAmount}&addInfo=Thanh%20toan%20don%20hang%20LS${Date.now()}`;
    }, [config.qr_url, config.payment_info, totalAmount]);

    const handleNextStep = () => {
        if (step === 1 && (!formData.fullName || !formData.phone || !formData.address || !formData.email)) {
            alert(t('checkout_error_fill_info'));
            return;
        }
        setStep(step + 1);
    };

    const handleCompleteOrder = async () => {
        setLoading(true);
        try {
            const orderData = {
                user_email: formData.email,
                total_amount: totalAmount,
                address: formData.address,
                phone: formData.phone,
                items: cartItems.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.price
                }))
            };

            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            if (res.ok) {
                clearCart();
                setStep(3);
            } else {
                const errorData = await res.json().catch(() => ({}));
                console.error("Order completion failed:", errorData);
                alert(`${t('checkout_error_create_order')}: ${errorData.detail || errorData.error || 'Unknown error'}`);
            }
        } catch (err) {
            console.error("Order error:", err);
            alert(t('checkout_error_connect_server'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="mb-12 flex items-center justify-between">
                <h1 className="text-4xl font-black">{t('checkout_title')}</h1>
                <div className="flex items-center gap-2 text-sm font-bold">
                    <span className={step >= 1 ? "text-blue-600" : "text-zinc-400"}>{t('checkout_info')}</span>
                    <ChevronRight size={16} className="text-zinc-300" />
                    <span className={step >= 2 ? "text-blue-600" : "text-zinc-400"}>{t('checkout_payment')}</span>
                    <ChevronRight size={16} className="text-zinc-300" />
                    <span className={step >= 3 ? "text-blue-600" : "text-zinc-400"}>{t('checkout_complete')}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {step === 1 && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <h3 className="text-2xl font-bold">{t('checkout_shipping_address')}</h3>
                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder={t('checkout_full_name')}
                                className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600"
                                value={formData.fullName}
                                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                            />
                            <input
                                type="email"
                                placeholder={t('checkout_email')}
                                className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                disabled={!!user}
                            />
                            <input
                                type="tel"
                                placeholder={t('checkout_phone')}
                                className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                            <textarea
                                placeholder={t('checkout_detail_address')}
                                className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600 h-32"
                                value={formData.address}
                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>
                        <button
                            onClick={handleNextStep}
                            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200"
                        >
                            {t('checkout_next_btn')}
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <h3 className="text-2xl font-bold">{t('checkout_payment_method')}</h3>
                        <div className="space-y-4">
                            <div className="p-6 border-2 border-blue-600 rounded-3xl bg-blue-50/50 flex items-center gap-4">
                                <QrCode className="text-blue-600" size={32} />
                                <div>
                                    <h4 className="font-bold">{t('checkout_qr_transfer')}</h4>
                                    <p className="text-xs text-zinc-500">{t('checkout_qr_desc')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl text-center border">
                            <img src={qrUrl} alt="Bank QR" className="w-64 h-64 mx-auto mb-6 rounded-2xl" />
                            <div className="space-y-4">
                                <div className="p-4 bg-zinc-50 rounded-2xl text-left">
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">{t('checkout_payment_details')}</p>
                                    <p className="text-sm font-bold whitespace-pre-line">{config.payment_info || 'Chưa cấu hình tài khoản'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-zinc-500">{t('checkout_amount_to_pay')}</p>
                                    <p className="text-4xl font-black text-blue-600">{totalAmount.toLocaleString()}đ</p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleCompleteOrder}
                            disabled={loading}
                            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {loading && <Loader2 className="animate-spin" size={20} />}
                            {t('checkout_complete_btn')}
                        </button>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="col-span-full text-center py-20 space-y-6"
                    >
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 className="text-green-600" size={48} />
                        </div>
                        <h2 className="text-4xl font-black">{t('checkout_success_title')}</h2>
                        <p className="text-zinc-500 max-w-md mx-auto">
                            {t('checkout_success_desc')}
                        </p>
                        <div className="pt-8">
                            <Link href="/profile">
                                <button className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200">
                                    {t('checkout_view_history_btn')}
                                </button>
                            </Link>
                        </div>
                    </motion.div>
                )}

                {/* Order Info (Always visible except success step) */}
                {step < 3 && (
                    <aside className="bg-zinc-50 p-8 rounded-[2.5rem] h-fit">
                        <h3 className="text-xl font-bold mb-6">{t('checkout_order_summary')}</h3>
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-zinc-500">{t('checkout_items_in_cart', { count: cartItems.length })}</span>
                                <Link href="/cart" className="text-sm text-blue-600 font-bold">{t('checkout_edit_cart')}</Link>
                            </div>
                            <hr />
                            {cartItems.map(item => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <span className="text-zinc-600 truncate max-w-[150px]">{item.name} x {item.quantity}</span>
                                    <span className="font-bold">{(item.price * item.quantity).toLocaleString()}đ</span>
                                </div>
                            ))}
                            <hr />
                            <div className="flex justify-between font-black text-xl">
                                <span>{t('checkout_total_amount')}</span>
                                <span>{totalAmount.toLocaleString()}đ</span>
                            </div>
                        </div>
                        <div className="p-4 bg-blue-600/10 rounded-2xl border border-blue-600/20 text-blue-800 text-xs leading-relaxed">
                            <strong>{t('checkout_note')}</strong> {t('checkout_note_desc')}
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
