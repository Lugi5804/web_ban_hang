'use client';

import React from 'react';
import Hero from '@/components/Hero';
import SupplierMarquee from '@/components/SupplierMarquee';
import { motion } from 'framer-motion';
import { ShoppingBag, Zap, ShieldCheck, Truck } from 'lucide-react';

const features = [
    { icon: Zap, title: "Nhanh chóng", desc: "Giao hàng thần tốc trong 2h" },
    { icon: ShieldCheck, title: "Chính hãng", desc: "Cam kết 100% hàng thật" },
    { icon: Truck, title: "Miễn phí", desc: "Cho đơn hàng trên 2 triệu" },
    { icon: ShoppingBag, title: "Đa dạng", desc: "Hơn 1000+ sản phẩm" },
];

export default function Home() {
    return (
        <div className="space-y-20 pb-20 bg-transparent">
            <Hero />
            <SupplierMarquee />

            {/* Features Section */}
            <section className="container mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {features.map((f, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="p-8 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md rounded-3xl text-center hover:shadow-xl transition-all border border-zinc-100 dark:border-zinc-800 group"
                        >
                            <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors">
                                <f.icon className="text-blue-600 group-hover:text-white transition-colors" size={32} />
                            </div>
                            <h4 className="font-bold text-lg mb-2">{f.title}</h4>
                            <p className="text-sm text-zinc-500">{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Featured Products (Placeholder) */}
            <section className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-4xl font-black mb-4 tracking-tight">Sản Phẩm Nổi Bật</h2>
                        <p className="text-zinc-500">Những thiết bị được ưa chuộng nhất tháng này</p>
                    </div>
                    <a href="/products" className="text-blue-600 font-bold hover:underline">Xem tất cả</a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {[1, 2, 3, 4].map((item) => (
                        <motion.div
                            key={item}
                            whileHover={{ y: -10 }}
                            className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-zinc-100 dark:border-zinc-800"
                        >
                            <div className="h-64 bg-zinc-100 dark:bg-zinc-800 relative group overflow-hidden">
                                <img
                                    src={`https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800&auto=format&fit=crop`}
                                    alt="Product"
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold text-sm shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                        Thêm vào giỏ
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <span className="text-[10px] font-bold uppercase text-blue-600 mb-2 block">Thiết bị điện</span>
                                <h3 className="font-bold text-lg mb-2">Ổ cắm điện âm sàn cao cấp</h3>
                                <div className="flex justify-between items-center">
                                    <span className="text-xl font-black">450.000đ</span>
                                    <div className="flex gap-1">
                                        <div className="w-3 h-3 rounded-full bg-zinc-200" />
                                        <div className="w-3 h-3 rounded-full bg-blue-600" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
}
