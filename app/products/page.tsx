'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { addToCart } from '@/lib/cart';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const categories = ["Tất cả", "Ổ cắm & Công tắc", "Đèn chiếu sáng", "Dây cáp điện", "Thiết bị đóng cắt", "Phụ kiện"];

const products = [
    { id: 1, name: "Công tắc cảm ứng Panasonic", price: 850000, category: "Ổ cắm & Công tắc", image: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800" },
    { id: 2, name: "Đèn LED Downlight Philips", price: 120000, category: "Đèn chiếu sáng", image: "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=800" },
    { id: 3, name: "Aptomat Schneider 32A", price: 210000, category: "Thiết bị đóng cắt", image: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=800" },
    { id: 4, name: "Ổ cắm âm sàn cao cấp", price: 450000, category: "Ổ cắm & Công tắc", image: "https://images.unsplash.com/photo-1621905252507-b35222bcad3d?q=80&w=800" },
    { id: 5, name: "Dây điện CVV 2x2.5", price: 15000, category: "Dây cáp điện", image: "https://images.unsplash.com/photo-1610494162455-2ae29fa76a26?q=80&w=800" },
    { id: 6, name: "Đèn chùm trang trí hiện đại", price: 3500000, category: "Đèn chiếu sáng", image: "https://images.unsplash.com/photo-1542718610-a1d656d1884c?q=80&w=800" },
];

export default function Shop() {
    const [activeCategory, setActiveCategory] = useState("Tất cả");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("Mới nhất");

    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCategory === "Tất cả" || p.category === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Page Header */}
            <div className="mb-12">
                <h1 className="text-4xl font-black mb-4">Cửa Hàng</h1>
                <p className="text-zinc-500">Khám phá hàng nghìn thiết bị điện chính hãng tại Luongxeom Shop</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Sidebar Filters */}
                <aside className="w-full lg:w-64 space-y-8">
                    <div>
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Filter size={18} /> Danh mục
                        </h3>
                        <div className="space-y-2">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={cn(
                                        "block w-full text-left px-4 py-2 rounded-xl transition-all text-sm",
                                        activeCategory === cat
                                            ? "bg-blue-600 text-white font-bold"
                                            : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl text-white">
                        <h4 className="font-bold mb-2">Ưu đãi hôm nay</h4>
                        <p className="text-xs text-blue-100 mb-4">Giảm giá lên đến 30% cho các thiết bị đèn chiếu sáng.</p>
                        <button className="w-full py-2 bg-white text-blue-600 rounded-full text-xs font-black">Nhận ngay</button>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1">
                    {/* Controls */}
                    <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input
                                type="text"
                                placeholder="Tìm sản phẩm..."
                                className="w-full pl-12 pr-4 py-3 bg-zinc-100 dark:bg-zinc-900 border-none rounded-2xl focus:ring-2 focus:ring-blue-600"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <span className="text-sm text-zinc-500 whitespace-nowrap">Sắp xếp:</span>
                            <div className="relative">
                                <button className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-bold">
                                    {sortBy} <ChevronDown size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredProducts.map((p) => (
                                <motion.div
                                    layout
                                    key={p.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="bg-white dark:bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-100 dark:border-zinc-900 hover:shadow-2xl transition-all group"
                                >
                                    <div className="h-60 bg-zinc-100 dark:bg-zinc-900 relative overflow-hidden">
                                        <img
                                            src={p.image}
                                            alt={p.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        <div className="absolute top-4 right-4 px-3 py-1 bg-white ring-1 ring-zinc-300 rounded-full text-[10px] font-black uppercase">
                                            {p.category}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="font-bold text-lg mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                            {p.name}
                                        </h3>
                                        <div className="flex justify-between items-center">
                                            <span className="text-xl font-black">{p.price.toLocaleString()}đ</span>
                                            <button
                                                onClick={() => addToCart(p)}
                                                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100"
                                            >
                                                <SlidingCartIcon />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="text-center py-20">
                            <p className="text-zinc-500">Không tìm thấy sản phẩm phù hợp.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function SlidingCartIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
    );
}
