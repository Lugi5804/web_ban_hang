'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function News() {
    const { t } = useTranslation();

    const newsItems = [
        {
            id: 1,
            title: "Cách lựa chọn ổ cắm thông minh cho ngôi nhà hiện đại",
            excerpt: "Ổ cắm thông minh không chỉ giúp bạn tiết kiệm điện năng mà còn mang lại sự tiện nghi vượt trội...",
            category: t('news_cat_guide'),
            author: "Admin",
            date: "25/01/2026",
            image: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800"
        },
        {
            id: 2,
            title: "Xu hướng sử dụng đèn LED âm trần năm 2026",
            excerpt: "Năm nay, các dòng đèn LED âm trần với khả năng đổi màu và điều khiển qua app đang dẫn đầu xu thế...",
            category: t('news_cat_trend'),
            author: "Luongxeom",
            date: "20/01/2026",
            image: "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=800"
        },
        {
            id: 3,
            title: "Lưu ý an toàn khi lắp đặt hệ thống điện gia đình",
            excerpt: "Việc lắp đặt hệ thống điện cần tuân thủ nghiêm ngặt các quy tắc an toàn để tránh rủi ro...",
            category: t('news_cat_tech'),
            author: "Kỹ thuật viên",
            date: "15/01/2026",
            image: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=800"
        },
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-12">
                <h1 className="text-4xl font-black mb-4">{t('news_page_title')}</h1>
                <p className="text-zinc-500">{t('news_page_subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {newsItems.map((item, i) => (
                    <motion.article
                        key={item.id}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        viewport={{ once: true }}
                        className="group"
                    >
                        <Link href={`/news/${item.id}`}>
                            <div className="relative h-64 rounded-3xl overflow-hidden mb-6 bg-zinc-100 dark:bg-slate-800 border border-zinc-100 dark:border-zinc-800">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute top-4 left-4 px-4 py-1.5 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase tracking-wider">
                                    {item.category}
                                </div>
                            </div>
                        </Link>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 text-xs text-zinc-500 font-bold">
                                <span className="flex items-center gap-1"><Calendar size={14} /> {item.date}</span>
                                <span className="flex items-center gap-1"><User size={14} /> {item.author}</span>
                            </div>
                            <Link href={`/news/${item.id}`}>
                                <h2 className="text-2xl font-bold leading-tight group-hover:text-blue-600 transition-colors">
                                    {item.title}
                                </h2>
                            </Link>
                            <p className="text-zinc-500 line-clamp-3 text-sm leading-relaxed">
                                {item.excerpt}
                            </p>
                            <Link href={`/news/${item.id}`} className="inline-flex items-center gap-2 text-sm font-black text-blue-600 hover:gap-4 transition-all uppercase tracking-widest">
                                {t('read_more')} <ArrowRight size={16} />
                            </Link>
                        </div>
                    </motion.article>
                ))}
            </div>
        </div>
    );
}
