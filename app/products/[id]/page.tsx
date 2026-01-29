'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, Share2, Check, ArrowLeft, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { addToCart } from '@/lib/cart';

export default function ProductDetail() {
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    const product = {
        id: 1, // This should normally come from the URL params or an API
        name: "Công tắc cảm ứng thông minh 2 nút",
        price: 850000,
        image: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800"
    };

    const images = [
        "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800",
        "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=800",
        "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=800",
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            <Link href="/products" className="inline-flex items-center gap-2 text-zinc-500 hover:text-blue-600 font-bold mb-8 transition-colors">
                <ArrowLeft size={18} /> Quay lại cửa hàng
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                {/* Gallery */}
                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="aspect-square rounded-[3rem] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800"
                    >
                        <img
                            src={images[selectedImage]}
                            alt="Product"
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                        />
                    </motion.div>
                    <div className="flex gap-4">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setSelectedImage(i)}
                                className={`w-24 h-24 rounded-2xl overflow-hidden border-4 transition-all ${selectedImage === i ? "border-blue-600 scale-105" : "border-transparent opacity-60 hover:opacity-100"}`}
                            >
                                <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div className="sapce-y-8">
                    <div className="mb-8">
                        <span className="text-sm font-black uppercase text-blue-600 tracking-widest mb-4 block">Panasonic</span>
                        <h1 className="text-5xl font-black mb-6 leading-tight">Công tắc cảm ứng thông minh 2 nút</h1>
                        <div className="flex items-center gap-6 mb-8">
                            <span className="text-4xl font-black text-blue-600">850.000đ</span>
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-black rounded-full">CÒN HÀNG</span>
                        </div>
                        <p className="text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed mb-8">
                            Sản phẩm cao cấp với mặt kính cường lực chống trầy xước, hỗ trợ điều khiển từ xa qua smartphone.
                            Thiết kế hiện đại chuẩn châu Âu, phù hợp cho mọi không gian sống thông minh.
                        </p>
                    </div>

                    <div className="flex flex-col gap-6 mb-12">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 rounded-2xl p-2 h-14 w-40 justify-between px-4">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 font-black text-xl hover:text-blue-600">-</button>
                                <span className="font-black text-lg">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="p-2 font-black text-xl hover:text-blue-600">+</button>
                            </div>
                            <button
                                onClick={() => addToCart(product, quantity)}
                                className="flex-1 h-14 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-95 shadow-xl shadow-blue-100"
                            >
                                <ShoppingCart size={20} /> Thêm vào giỏ
                            </button>
                            <button className="h-14 w-14 border border-zinc-200 rounded-2xl flex items-center justify-center hover:bg-zinc-50 transition-colors">
                                <Heart size={20} />
                            </button>
                        </div>

                        <button className="w-full h-14 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200">
                            Mua ngay
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="text-blue-600" size={24} />
                            <div className="text-xs">
                                <p className="font-bold">Bảo hành 24 tháng</p>
                                <p className="text-zinc-500">Chính hãng 100%</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Truck className="text-blue-600" size={24} />
                            <div className="text-xs">
                                <p className="font-bold">Giao hàng 2h</p>
                                <p className="text-zinc-500">Khu vực nội thành</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <RotateCcw className="text-blue-600" size={24} />
                            <div className="text-xs">
                                <p className="font-bold">Đổi trả 7 ngày</p>
                                <p className="text-zinc-500">Lỗi từ nhà sản xuất</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
