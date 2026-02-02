'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { addToCart } from '@/lib/cart';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    image_url: string;
    category_id?: number;
    // adding missing properties that might be needed
}

interface Category {
    id: number;
    name: string;
    slug: string;
}

export default function Shop() {
    const [activeCategoryId, setActiveCategoryId] = useState<number | "all">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("Mới nhất");
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        Promise.all([
            fetch('/api/products').then(res => res.json()),
            fetch('/api/categories').then(res => res.json())
        ]).then(([productsData, categoriesData]) => {
            setProducts(productsData);
            setCategories(categoriesData);
            setLoading(false);
        }).catch(err => {
            console.error("Failed to fetch data", err);
            setLoading(false);
        });
    }, []);

    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCategoryId === "all" || p.category_id === activeCategoryId;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (loading) {
        return <div className="container mx-auto px-4 py-20 text-center">Loading...</div>;
    }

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
                            <button
                                onClick={() => setActiveCategoryId("all")}
                                className={cn(
                                    "block w-full text-left px-4 py-2 rounded-xl transition-all text-sm",
                                    activeCategoryId === "all"
                                        ? "bg-blue-600 text-white font-bold"
                                        : "hover:bg-zinc-100 text-zinc-600"
                                )}
                            >
                                Tất cả
                            </button>
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategoryId(cat.id)}
                                    className={cn(
                                        "block w-full text-left px-4 py-2 rounded-xl transition-all text-sm",
                                        activeCategoryId === cat.id
                                            ? "bg-blue-600 text-white font-bold"
                                            : "hover:bg-zinc-100 text-zinc-600"
                                    )}
                                >
                                    {cat.name}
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
                                className="w-full pl-12 pr-4 py-3 bg-zinc-100 border-none rounded-2xl focus:ring-2 focus:ring-blue-600"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <span className="text-sm text-zinc-500 whitespace-nowrap">Sắp xếp:</span>
                            <div className="relative">
                                <button className="flex items-center gap-2 px-6 py-3 bg-white border border-zinc-200 rounded-2xl text-sm font-bold">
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
                                    className="bg-white rounded-3xl overflow-hidden border border-zinc-100 hover:shadow-2xl transition-all group relative"
                                >
                                    <Link href={`/products/${p.id}`} className="block h-60 bg-zinc-100 relative overflow-hidden cursor-pointer">
                                        <img
                                            src={p.image_url}
                                            alt={p.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        <div className="absolute top-4 right-4 px-3 py-1 bg-white ring-1 ring-zinc-300 rounded-full text-[10px] font-black uppercase">
                                            {categories.find(c => c.id === p.category_id)?.name || 'Sản phẩm'}
                                        </div>
                                    </Link>
                                    <div className="p-6">
                                        <Link href={`/products/${p.id}`}>
                                            <h3 className="font-bold text-lg mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                                [DB] {p.name}
                                            </h3>
                                        </Link>
                                        <div className="flex justify-between items-center">
                                            <span className="text-xl font-black">{p.price.toLocaleString()}đ</span>
                                            <button
                                                onClick={() => addToCart({ ...p, image: p.image_url }, 1)}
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
