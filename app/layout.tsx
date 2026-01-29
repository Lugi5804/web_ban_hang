'use client';

import React from 'react';
import Header from '@/components/Header';
import { Inter } from 'next/font/google';
import "./globals.css";

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="vi" className="scroll-smooth">
            <body className={`${inter.className} antialiased bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 min-h-screen flex flex-col`}>
                <Header />
                <main className="flex-grow pt-24 lg:pt-32">
                    {children}
                </main>
                <footer className="bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 py-12">
                    <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="col-span-1 md:col-span-2">
                            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">LUONGXEOM SHOP</h2>
                            <p className="text-zinc-500 dark:text-zinc-400 max-w-sm">
                                Chuyên cung cấp thiết bị điện, phụ kiện công nghệ cao cấp.
                                Mang đến giải pháp hiện đại cho ngôi nhà của bạn.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-bold mb-4 uppercase text-zinc-400 text-sm">Liên kết</h3>
                            <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
                                <li><a href="/products" className="hover:text-blue-600 transition-colors">Sản phẩm</a></li>
                                <li><a href="/news" className="hover:text-blue-600 transition-colors">Tin tức</a></li>
                                <li><a href="/about" className="hover:text-blue-600 transition-colors">Về chúng tôi</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-bold mb-4 uppercase text-zinc-400 text-sm">Hỗ trợ</h3>
                            <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
                                <li><a href="/policy" className="hover:text-blue-600 transition-colors">Chính sách bảo hành</a></li>
                                <li><a href="/shipping" className="hover:text-blue-600 transition-colors">Vận chuyển</a></li>
                                <li><a href="/contact" className="hover:text-blue-600 transition-colors">Liên hệ</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="container mx-auto px-4 mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800 text-center text-zinc-400 text-sm">
                        © 2026 Luongxeom Shop. All rights reserved.
                    </div>
                </footer>
            </body>
        </html>
    );
}
