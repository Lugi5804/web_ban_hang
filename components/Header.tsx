'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Search, ShoppingCart, User, Phone, Mail, Facebook,
    Menu, X, Globe, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getCart } from '@/lib/cart';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const languages = [
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'en', name: 'English' },
    { code: 'zh', name: '中文' },
];

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [cartCount, setCartCount] = useState(0);
    const { t, i18n } = useTranslation();
    const pathname = usePathname();

    useEffect(() => {
        const updateCart = () => {
            const cart = getCart();
            setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
        };
        updateCart();
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        window.addEventListener('cart-updated', updateCart);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('cart-updated', updateCart);
        };
    }, []);

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
        setIsLangOpen(false);
    };

    const navItems = [
        { name: t('nav_home'), href: '/' },
        { name: t('nav_products'), href: '/products' },
        { name: t('nav_news'), href: '/news' },
        { name: t('nav_contact'), href: '/contact' },
    ];

    return (
        <header className="fixed top-0 left-0 w-full z-50 transition-all duration-300">
            {/* Top Bar - Hidden on scroll */}
            <AnimatePresence>
                {!isScrolled && (
                    <motion.div
                        initial={{ height: 40, opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-slate-50/80 dark:bg-zinc-900/80 border-b border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs overflow-hidden"
                    >
                        <div className="container mx-auto h-full flex items-center justify-between px-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1"><Phone size={12} /> 0900.xxx.xxx</span>
                                <span className="flex items-center gap-1 hidden sm:flex"><Mail size={12} /> info@luongxeom.shop</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Link href="#" className="hover:text-blue-400 transition-colors"><Facebook size={14} /></Link>
                                <div className="relative">
                                    <button
                                        onClick={() => setIsLangOpen(!isLangOpen)}
                                        className="flex items-center gap-1 hover:text-zinc-300 transition-colors uppercase font-bold"
                                    >
                                        <Globe size={12} /> {i18n.language.toUpperCase()} <ChevronDown size={10} />
                                    </button>
                                    <AnimatePresence>
                                        {isLangOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute right-0 mt-2 w-32 bg-white text-zinc-900 shadow-xl rounded-lg overflow-hidden z-50"
                                            >
                                                {languages.map(lang => (
                                                    <button
                                                        key={lang.code}
                                                        className="block w-full text-left px-4 py-2 hover:bg-zinc-100 transition-colors text-sm"
                                                        onClick={() => setIsLangOpen(false)}
                                                    >
                                                        {lang.name}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Nav */}
            <div className={cn(
                "w-full transition-all duration-300 backdrop-blur-md",
                isScrolled ? "bg-white/80 dark:bg-zinc-900/80 shadow-lg py-2" : "bg-white/60 dark:bg-zinc-900/60 py-4"
            )}>
                <div className="container mx-auto px-4 flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            LUONGXEOM
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-8">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "text-sm font-semibold transition-colors relative group",
                                    pathname === item.href ? "text-blue-600" : "text-zinc-600 dark:text-zinc-400 hover:text-blue-500"
                                )}
                            >
                                {item.name}
                                <span className={cn(
                                    "absolute -bottom-1 left-0 h-0.5 bg-blue-600 transition-all duration-300",
                                    pathname === item.href ? "w-full" : "w-0 group-hover:w-full"
                                )} />
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center relative">
                            <input
                                type="text"
                                placeholder="Tìm kiếm..."
                                className="pl-10 pr-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 border-none text-sm focus:ring-2 focus:ring-blue-500 transition-all w-48 focus:w-64"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Search className="absolute left-3 text-zinc-400" size={16} />
                        </div>

                        <Link href="/cart" className="relative p-2 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors">
                            <ShoppingCart size={22} />
                            {cartCount > 0 && (
                                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        <Link href="/auth/login" className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors">
                            <User size={22} />
                        </Link>

                        <button
                            className="lg:hidden p-2 text-zinc-600"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        className="fixed inset-0 top-[60px] bg-white dark:bg-zinc-950 z-40 lg:hidden px-4 py-8"
                    >
                        <div className="flex flex-col gap-6">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="text-2xl font-bold"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <hr />
                            <Link href="/auth/login" className="text-xl font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                                Đăng nhập
                            </Link>
                            <div className="flex gap-4">
                                {languages.map(lang => (
                                    <button key={lang.code} className="px-4 py-2 border rounded-full text-sm">
                                        {lang.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
