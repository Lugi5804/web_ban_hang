'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Hero() {
    return (
        <section className="relative h-[80vh] flex items-center overflow-hidden bg-transparent">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50 to-transparent dark:from-blue-900/10 z-0" />
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, 0]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl z-0"
            />

            <div className="container mx-auto px-4 z-10">
                <div className="max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-wider text-blue-600 uppercase bg-blue-50 dark:bg-blue-900/30 rounded-full">
                            New Arrival 2026
                        </span>
                        <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight tracking-tighter">
                            Nâng Tầm Không Gian <br />
                            <span className="text-blue-600">Với Thiết Bị Điện</span> Thông Minh
                        </h1>
                        <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-10 max-w-xl leading-relaxed">
                            Khám phá bộ sưu tập thiết bị điện hiện đại, tinh tế và bền bỉ từ Luongxeom Shop.
                            Giải pháp tối ưu cho ngôi nhà thông minh của bạn.
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <Link href="/products">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl flex items-center gap-2 shadow-xl shadow-blue-100 group"
                                >
                                    Mua sắm ngay
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </motion.button>
                            </Link>
                            <Link href="/news">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-8 py-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-bold rounded-xl hover:bg-zinc-50 transition-colors"
                                >
                                    Xem tin tức
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
