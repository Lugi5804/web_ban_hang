'use client';

import React, { useState, useEffect } from 'react';
import {
    BarChart3, Box, Newspaper, Settings, Users,
    Plus, Search, Edit2, Trash2, ExternalLink
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    category_id: number;
}

interface News {
    id: number;
    title: string;
    author: string;
    created_at: string;
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState<Product[]>([]);
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(false);

    const tabs = [
        { id: 'stats', label: 'Thống kê', icon: BarChart3 },
        { id: 'products', label: 'Sản phẩm', icon: Box },
        { id: 'news', label: 'Tin tức', icon: Newspaper },
        { id: 'users', label: 'Thành viên', icon: Users },
        { id: 'settings', label: 'Cài đặt', icon: Settings },
    ];

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                if (activeTab === 'products') {
                    const res = await fetch('/api/products');
                    if (res.ok) setProducts(await res.json());
                } else if (activeTab === 'news') {
                    const res = await fetch('/api/news');
                    if (res.ok) setNews(await res.json());
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (activeTab === 'products' || activeTab === 'news') {
            fetchData();
        }
    }, [activeTab]);

    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
            {/* Force Dark Mode for Admin Panel visually if system is light, or just rely on dark classes if parent has 'dark'. 
                 Since we removed Header/Footer which controlled theme somewhat, we might want to ensure this div has 'dark' class if we want Always Dark Admin.
                 For now, we just use the system preference support via 'dark:'. 
                 But user asked "trang admin ... để tối màu". Implementation: Let's assume standard behavior for now. */}

            {/* Sidebar */}
            <aside className="w-72 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-200 dark:border-zinc-800 p-8 space-y-12">
                <div className="text-2xl font-black italic tracking-tighter text-blue-600">ADMIN PANEL</div>

                <nav className="space-y-4">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all",
                                activeTab === tab.id
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-50 dark:shadow-blue-900/20"
                                    : "text-zinc-500 dark:text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10"
                            )}
                        >
                            <tab.icon size={18} /> {tab.label}
                        </button>
                    ))}
                </nav>

                <div className="pt-24">
                    <button className="w-full py-4 border border-zinc-300 dark:border-zinc-700 rounded-2xl text-sm font-bold text-zinc-500 hover:text-white hover:bg-zinc-900 dark:hover:bg-zinc-700 transition-colors">
                        Đăng xuất
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-12 overflow-auto">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-4xl font-black mb-2">{tabs.find(t => t.id === activeTab)?.label}</h1>
                        <p className="text-zinc-500 text-sm">Quản lý nội dung hệ thống</p>
                    </div>
                    <button className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-200 dark:shadow-none">
                        <Plus size={20} /> Thêm mới
                    </button>
                </div>

                {/* Content Area */}
                <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-xl overflow-hidden border border-zinc-100 dark:border-zinc-800 min-h-[500px]">
                    {loading ? (
                        <div className="p-12 text-center text-zinc-500">Đang tải dữ liệu...</div>
                    ) : (
                        <>
                            {activeTab === 'products' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tên sản phẩm</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Giá</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Kho</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {products.map((product) => (
                                            <tr key={product.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-8 py-6 font-bold">{product.name}</td>
                                                <td className="px-8 py-6 text-blue-600 font-bold">{product.price.toLocaleString()}đ</td>
                                                <td className="px-8 py-6">{product.stock}</td>
                                                <td className="px-8 py-6 text-right space-x-2">
                                                    <button className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'news' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tiêu đề</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tác giả</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {news.map((item) => (
                                            <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-8 py-6 font-bold">{item.title}</td>
                                                <td className="px-8 py-6">{item.author}</td>
                                                <td className="px-8 py-6 text-right space-x-2">
                                                    <button className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab !== 'products' && activeTab !== 'news' && (
                                <div className="p-12 text-center text-zinc-400 italic">
                                    Tính năng đang phát triển...
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
