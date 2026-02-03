'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Search, ShoppingCart, User, Phone, Mail, Facebook,
    Menu, X, Globe, ChevronDown, LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getCart } from '@/lib/cart';
import supabase from '@/lib/supabase/client';
import { User as SupabaseUser } from '@supabase/supabase-js';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const languages = [
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'en', name: 'English' },
    { code: 'zh', name: '中文' },
];

interface ProductResult {
    id: number;
    name: string;
    price: number;
    image_url: string;
}

interface NewsResult {
    id: number;
    title: string;
}

interface SearchResult {
    products: ProductResult[];
    news: NewsResult[];
}

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult>({ products: [], news: [] });
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    const [cartCount, setCartCount] = useState(0);
    const [user, setUser] = useState<SupabaseUser | null>(null);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const { t, i18n } = useTranslation();
    const pathname = usePathname();
    const router = useRouter();
    // supabase is imported from '@/lib/supabase/client'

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

        // Close search on click outside
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
            setUser(session?.user ?? null);
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('cart-updated', updateCart);
            document.removeEventListener('mousedown', handleClickOutside);
            subscription.unsubscribe();
        };
    }, []);

    // Search Effect (Debounced)
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults({ products: [], news: [] });
            return;
        }

        const timer = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
                const data = await res.json();
                setSearchResults(data);
            } catch (error) {
                console.error("Search error", error);
            } finally {
                setIsSearching(false);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const changeLanguage = (lng: string) => {
        console.log('Changing language to:', lng);
        i18n.changeLanguage(lng).then(() => {
            console.log('Language changed to:', i18n.language);
        });
        setIsLangOpen(false);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.refresh();
        setIsUserMenuOpen(false);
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
                        className="bg-slate-50/80 border-b border-zinc-100 text-zinc-600 text-xs overflow-hidden"
                    >
                        <div className="container mx-auto h-full flex items-center justify-between px-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1"><Phone size={12} /> 0900.xxx.xxx</span>
                                <span className="flex items-center gap-1 hidden sm:flex"><Mail size={12} /> info@luongxeom.shop</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Link href="#" className="hover:text-blue-400 transition-colors"><Facebook size={14} /></Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Nav */}
            <div className={cn(
                "w-full transition-all duration-300 backdrop-blur-md",
                isScrolled ? "bg-white/80 shadow-lg py-2" : "bg-white/60 py-4"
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
                                    pathname === item.href ? "text-blue-600" : "text-zinc-600 hover:text-blue-500"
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
                        <div className="hidden md:flex items-center relative group" ref={searchRef}>
                            <input
                                type="text"
                                placeholder={t('search_placeholder')}
                                className="pl-10 pr-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 border-none text-sm focus:ring-2 focus:ring-blue-500 transition-all w-48 focus:w-80"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                            />
                            <Search className="absolute left-3 text-zinc-400" size={16} />

                            {/* Search Suggestions */}
                            <AnimatePresence>
                                {isSearchFocused && (searchQuery.length > 1 || searchResults.products.length > 0 || searchResults.news.length > 0) && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden z-[60]"
                                    >
                                        {isSearching ? (
                                            <div className="p-4 text-center text-zinc-400 text-sm">{t('search_searching')}</div>
                                        ) : (
                                            <>
                                                {searchResults.products.length > 0 && (
                                                    <div className="p-2">
                                                        <div className="px-3 py-1 text-[10px] font-black uppercase text-zinc-400 tracking-wider font-bold">{t('nav_products')}</div>
                                                        {searchResults.products.map((p: ProductResult) => (
                                                            <Link
                                                                key={p.id}
                                                                href={`/products/${p.id}`}
                                                                onClick={() => setIsSearchFocused(false)}
                                                                className="flex items-center gap-3 p-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors group/item"
                                                            >
                                                                <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-zinc-100" />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-bold truncate text-zinc-700 dark:text-zinc-200 group-hover/item:text-blue-600 transition-colors">{p.name}</p>
                                                                    <p className="text-xs text-red-500 font-bold">{p.price.toLocaleString()}đ</p>
                                                                </div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                )}

                                                {searchResults.news.length > 0 && (
                                                    <div className="p-2 border-t border-zinc-100 dark:border-zinc-800">
                                                        <div className="px-3 py-1 text-[10px] font-black uppercase text-zinc-400 tracking-wider font-bold">{t('nav_news')}</div>
                                                        {searchResults.news.map((n: NewsResult) => (
                                                            <Link
                                                                key={n.id}
                                                                href={`/news/${n.id}`}
                                                                onClick={() => setIsSearchFocused(false)}
                                                                className="block p-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-sm font-medium text-zinc-600 dark:text-zinc-300 truncate"
                                                            >
                                                                {n.title}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                )}

                                                {searchResults.products.length === 0 && searchResults.news.length === 0 && searchQuery.length > 2 && (
                                                    <div className="p-4 text-center text-zinc-400 text-sm">{t('search_no_results')}</div>
                                                )}
                                            </>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <Link href="/cart" className="relative p-2 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors">
                            <ShoppingCart size={22} />
                            {cartCount > 0 && (
                                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        <div className="relative">
                            <button
                                onClick={() => setIsLangOpen(!isLangOpen)}
                                className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors flex items-center gap-1 uppercase font-black text-[10px]"
                            >
                                <Globe size={20} />
                                <span>{(i18n.language?.split('-')[0] || 'vi').toUpperCase()}</span>
                            </button>
                            <AnimatePresence>
                                {isLangOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute right-0 mt-2 w-32 bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl overflow-hidden z-50 border border-zinc-100 dark:border-zinc-800"
                                    >
                                        {languages.map(lang => (
                                            <button
                                                key={lang.code}
                                                className="block w-full text-left px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-xs font-bold"
                                                onClick={() => changeLanguage(lang.code)}
                                            >
                                                {lang.name}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {user ? (
                            <div className="relative">
                                <button
                                    className="p-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors flex items-center gap-1"
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                >
                                    <User size={22} className="fill-current" />
                                </button>
                                <AnimatePresence>
                                    {isUserMenuOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-900 shadow-xl rounded-lg overflow-hidden z-50 border border-zinc-100 dark:border-zinc-800"
                                        >
                                            <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                                                <p className="text-sm font-bold truncate">{user.email}</p>
                                            </div>
                                            <Link
                                                href="/profile"
                                                onClick={() => setIsUserMenuOpen(false)}
                                                className="w-full text-left px-4 py-3 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/50 flex items-center gap-2"
                                            >
                                                <User size={16} /> {t('my_profile')}
                                            </Link>
                                            <button
                                                onClick={handleSignOut}
                                                className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 flex items-center gap-2"
                                            >
                                                <LogOut size={16} /> {t('logout')}
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <Link href="/auth/login" className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 transition-colors">
                                <User size={22} />
                            </Link>
                        )}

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
                            {user ? (
                                <>
                                    <div className="text-sm font-bold text-zinc-500">{user.email}</div>
                                    <button onClick={handleSignOut} className="text-xl font-medium text-red-500 text-left">
                                        {t('logout')}
                                    </button>
                                </>
                            ) : (
                                <Link href="/auth/login" className="text-xl font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                                    {t('login_now')}
                                </Link>
                            )}

                            <div className="flex gap-4">
                                {languages.map(lang => (
                                    <button
                                        key={lang.code}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all",
                                            i18n.language?.startsWith(lang.code) ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200" : "bg-white text-zinc-600 border-zinc-100"
                                        )}
                                        onClick={() => {
                                            changeLanguage(lang.code);
                                            setIsMobileMenuOpen(false);
                                        }}
                                    >
                                        {lang.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header >
    );
}
