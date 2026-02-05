'use client';

import React from 'react';
import Hero from '@/components/Hero';
import SupplierMarquee from '@/components/SupplierMarquee';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck, Truck, ShoppingBag } from 'lucide-react';
import { addToCart } from '@/lib/cart';
import { useTranslation } from 'react-i18next';

interface Product {
    id: number;
    name: string;
    price: number;
    image_url: string;
    description: string;
    category_id?: number;
    is_featured?: boolean;
}

export default function Home() {
    const { t } = useTranslation();
    const [featuredProducts, setFeaturedProducts] = React.useState<Product[]>([]);

    const features = [
        { icon: Zap, title: t('feat_fast'), desc: t('feat_fast_desc') },
        { icon: ShieldCheck, title: t('feat_genuine'), desc: t('feat_genuine_desc') },
        { icon: Truck, title: t('feat_free'), desc: t('feat_free_desc') },
        { icon: ShoppingBag, title: t('feat_diverse'), desc: t('feat_diverse_desc') },
    ];

    React.useEffect(() => {
        fetch('/api/products')
            .then(res => res.json())
            .then((data: Product[]) => {
                // Filter for featured or just take the first 4
                const featured = data.filter(p => p.is_featured).slice(0, 4);
                // If no featured flag in response (it's in model but maybe not all have it), fallback to slice
                setFeaturedProducts(featured.length > 0 ? featured : data.slice(0, 4));
            })
            .catch(err => console.error("Failed to fetch products", err));
    }, []);

    return (
        <div className="space-y-20 pb-20 bg-transparent">
            <Hero />

            {/* Features Section */}
            <section className="container mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {features.map((f, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="p-8 bg-white/70 backdrop-blur-md rounded-3xl text-center hover:shadow-xl transition-all border border-zinc-100 group"
                        >
                            <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors">
                                <f.icon className="text-blue-600 group-hover:text-white transition-colors" size={32} />
                            </div>
                            <h4 className="font-bold text-lg mb-2">{f.title}</h4>
                            <p className="text-sm text-zinc-500">{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Featured Products (Placeholder) */}
            <section className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-4xl font-black mb-4 tracking-tight">{t('featured_products')}</h2>
                        <p className="text-zinc-500">{t('featured_products_desc')}</p>
                    </div>
                    <a href="/products" className="text-blue-600 font-bold hover:underline">{t('view_all')}</a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {featuredProducts.map((p) => (
                        <motion.div
                            key={p.id}
                            whileHover={{ y: -10 }}
                            className="bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-zinc-100 relative group"
                        >
                            <Link href={`/products/${p.id}`} className="block h-64 bg-zinc-100 relative overflow-hidden">
                                <img
                                    src={p.image_url}
                                    alt={p.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault(); // Prevent navigation when clicking 'Add to cart'
                                            addToCart({ ...p, image: p.image_url }, 1);
                                        }}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold text-sm shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform"
                                    >
                                        {t('add_to_cart')}
                                    </button>
                                </div>
                            </Link>
                            <div className="p-6">
                                <span className="text-[10px] font-bold uppercase text-blue-600 mb-2 block">{t('featured_products')}</span>
                                <Link href={`/products/${p.id}`}>
                                    <h3 className="font-bold text-lg mb-2 line-clamp-1 hover:text-blue-600 transition-colors">{p.name}</h3>
                                </Link>
                                <div className="flex justify-between items-center">
                                    <span className="text-xl font-black">{p.price.toLocaleString()}đ</span>
                                    <div className="flex gap-1">
                                        <div className="w-3 h-3 rounded-full bg-zinc-200" />
                                        <div className="w-3 h-3 rounded-full bg-blue-600" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            <SupplierMarquee />
        </div>
    );
}
