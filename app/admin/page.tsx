'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart3, Box, Newspaper, Settings, Users,
    Plus, Search, Edit2, Trash2, ExternalLink
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('products');

    const tabs = [
        { id: 'stats', label: 'Thống kê', icon: BarChart3 },
        { id: 'products', label: 'Sản phẩm', icon: Box },
        { id: 'news', label: 'Tin tức', icon: Newspaper },
        { id: 'users', label: 'Thành viên', icon: Users },
        { id: 'settings', label: 'Cài đặt', icon: Settings },
    ];

    return (
        <div className="flex min-h-[calc(100vh-80px)] lg:min-h-[calc(100vh-128px)] bg-zinc-50 dark:bg-zinc-950">
            {/* Sidebar */}
            <aside className="w-72 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-100 dark:border-zinc-800 p-8 space-y-12">
                <div className="text-2xl font-black italic tracking-tighter text-blue-600">ADMIN PANEL</div>

                <nav className="space-y-4">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all",
                                activeTab === tab.id
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                                    : "text-zinc-400 hover:text-blue-600 hover:bg-blue-50"
                            )}
                        >
                            <tab.icon size={18} /> {tab.label}
                        </button>
                    ))}
                </nav>

                <div className="pt-24">
                    <button className="w-full py-4 border border-zinc-700 rounded-2xl text-sm font-bold text-zinc-500 hover:text-white transition-colors">
                        Đăng xuất
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-12 overflow-auto">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-4xl font-black mb-2">{tabs.find(t => t.id === activeTab)?.label}</h1>
                        <p className="text-zinc-500 text-sm">Quản lý nội dung và hệ thống Luongxeom Shop</p>
                    </div>
                    <button className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-200">
                        <Plus size={20} /> Thêm mới
                    </button>
                </div>

                {/* Content Area */}
                <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
                    <div className="p-8 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                        <div className="relative w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                            <input
                                type="text"
                                placeholder="Tìm kiếm..."
                                className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl text-sm"
                            />
                        </div>
                    </div>

                    <table className="w-full">
                        <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                            <tr>
                                <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Thông tin</th>
                                <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Danh mục</th>
                                <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Giá / Tồn kho</th>
                                <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <tr key={i} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                    <td className="px-8 py-6 flex items-center gap-4">
                                        <div className="w-12 h-12 bg-zinc-100 rounded-lg overflow-hidden flex-shrink-0" />
                                        <div>
                                            <p className="font-bold text-sm">Sản phẩm mẫu #{i}</p>
                                            <p className="text-xs text-zinc-400">ID: PRD-1029{i}</p>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-black rounded-full uppercase">Thiết bị điện</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <p className="font-black text-sm">450.000đ</p>
                                        <p className="text-xs text-green-500">Còn 24 sp</p>
                                    </td>
                                    <td className="px-8 py-6 text-right space-x-2">
                                        <button className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                        <button className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                        <button className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors"><ExternalLink size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
