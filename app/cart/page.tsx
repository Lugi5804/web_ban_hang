'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, CreditCard, ArrowRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export default function Cart() {
    const { t } = useTranslation();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const savedCart = localStorage.getItem('ls_cart');
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('ls_cart', JSON.stringify(cart));
        }
    }, [cart, isLoaded]);

    const updateQuantity = (id: number, delta: number) => {
        setCart(prev => prev.map(item =>
            item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
        ));
    };

    const removeItem = (id: number) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > 2000000 ? 0 : 30000;
    const total = subtotal + shipping;

    if (cart.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="w-24 h-24 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag size={40} className="text-zinc-400" />
                </div>
                <h2 className="text-3xl font-black mb-4">{t('cart_empty')}</h2>
                <p className="text-zinc-500 mb-8">{t('cart_empty_desc')}</p>
                <Link href="/products">
                    <button className="px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl">
                        {t('back_to_shop')}
                    </button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-black mb-12">{t('cart_title')}</h1>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Cart Items */}
                <div className="flex-1 space-y-6">
                    <AnimatePresence>
                        {cart.map((item) => (
                            <motion.div
                                layout
                                key={item.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="flex items-center gap-6 p-6 bg-white rounded-3xl border border-zinc-100 group"
                            >
                                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-100">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                                    <p className="text-sm text-zinc-500 mb-2">{item.price.toLocaleString()}đ</p>

                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-sm font-bold">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-blue-600"><Minus size={14} /></button>
                                            <span className="w-8 text-center">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-blue-600"><Plus size={14} /></button>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-zinc-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <span className="text-xl font-black">{(item.price * item.quantity).toLocaleString()}đ</span>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Summary */}
                <aside className="w-full lg:w-96">
                    <div className="p-8 bg-white/60 backdrop-blur-xl border border-white rounded-[2.5rem] shadow-xl space-y-6 sticky top-32">
                        <h2 className="text-2xl font-black mb-8">{t('cart_total_order')}</h2>

                        <div className="space-y-4">
                            <div className="flex justify-between text-zinc-600">
                                <span>{t('cart_subtotal')}</span>
                                <span className="font-bold">{subtotal.toLocaleString()}đ</span>
                            </div>
                            <div className="flex justify-between text-zinc-600">
                                <span>{t('cart_shipping_fee')}</span>
                                <span className="font-bold">{shipping === 0 ? t('cart_free') : `${shipping.toLocaleString()}đ`}</span>
                            </div>
                            <hr className="border-zinc-200" />
                            <div className="flex justify-between text-xl font-black">
                                <span>{t('cart_total')}</span>
                                <span className="text-blue-600">{total.toLocaleString()}đ</span>
                            </div>
                        </div>

                        <Link href="/checkout">
                            <button className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center justify-center gap-2 mt-6 hover:bg-blue-700 transition-all">
                                {t('cart_checkout_btn')} <ArrowRight size={20} />
                            </button>
                        </Link>
                    </div>
                </aside>
            </div>
        </div>
    );
}
