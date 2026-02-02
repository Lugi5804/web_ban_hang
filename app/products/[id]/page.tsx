'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Minus, Plus, ShoppingCart, Check, ArrowLeft, Truck, ShieldCheck, RefreshCcw } from 'lucide-react';
import { addToCart } from '@/lib/cart';
import { useTranslation } from 'react-i18next';

interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    image_url: string;
    category_id: number;
    stock: number;
    is_featured: boolean;
}

interface Category {
    id: number;
    name: string;
}

export default function ProductDetail() {
    const params = useParams();
    const { t } = useTranslation();
    const [product, setProduct] = useState<Product | null>(null);
    const [category, setCategory] = useState<Category | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${params.id}`);
                const text = await res.text();
                // console.log("Raw API Response:", text); // Debugging

                if (!res.ok) {
                    throw new Error(`Failed to fetch product: ${res.status} ${res.statusText}`);
                }

                let data;
                try {
                    data = JSON.parse(text);
                } catch (e) {
                    console.error("JSON Parse Error. Raw response:", text);
                    throw new Error("Invalid API response format");
                }
                setProduct(data);

                // Fetch category info if needed, or just display "Sản phẩm"
                if (data.category_id) {
                    // Optimistic or separate fetch if needed. For now we assume we might not need full category details immediately 
                    // or we can fetch categories list and find.
                    // But let's keep it simple.
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchProduct();
        }
    }, [params.id]);

    const handleAddToCart = () => {
        if (product) {
            addToCart({ ...product, image: product.image_url }, quantity);
            // Could add toast notification here
            window.dispatchEvent(new Event('cart-updated'));
        }
    };

    if (loading) return <div className="min-h-screen pt-32 pb-20 flex justify-center items-center">{t('loading', 'Loading...')}</div>;
    if (error || !product) return (
        <div className="min-h-screen pt-32 pb-20 container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold text-red-500 mb-4">{t('product_not_found', 'Oops! Product not found.')}</h1>
            <Link href="/products" className="text-blue-600 hover:underline flex items-center justify-center gap-2">
                <ArrowLeft size={16} /> {t('back_to_shop', 'Back to Shop')}
            </Link>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <Link href="/products" className="inline-flex items-center gap-2 text-zinc-500 hover:text-blue-600 mb-8 transition-colors">
                <ArrowLeft size={16} /> {t('back_to_shop', 'Quay lại cửa hàng')}
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-zinc-100 rounded-3xl overflow-hidden aspect-square relative group"
                >
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                </motion.div>

                {/* Details Section */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                >
                    <div>
                        <span className="text-blue-600 font-bold uppercase tracking-wider text-xs">ID: {product.id}</span>
                        <h1 className="text-3xl md:text-4xl font-black text-zinc-900 mt-2">{product.name}</h1>
                    </div>

                    <p className="text-3xl font-bold text-blue-600">
                        {product.price.toLocaleString()}đ
                    </p>

                    <div className="prose prose-zinc text-zinc-600">
                        <p>{product.description}</p>
                    </div>

                    <div className="flex items-center gap-4 py-6 border-y border-zinc-100">
                        <div className="flex items-center bg-zinc-100 rounded-full">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-10 h-10 flex items-center justify-center text-zinc-600 hover:text-black transition-colors"
                            >
                                <Minus size={16} />
                            </button>
                            <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                            <button
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-10 h-10 flex items-center justify-center text-zinc-600 hover:text-black transition-colors"
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        <button
                            onClick={handleAddToCart}
                            className="flex-1 py-3 px-6 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                        >
                            <ShoppingCart size={20} />
                            {t('add_to_cart', 'Thêm vào giỏ')}
                        </button>
                    </div>

                    {/* Features / Trust Badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex items-start gap-3 p-4 bg-zinc-50/50 rounded-2xl border border-zinc-100">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-sm text-zinc-900">{t('warranty_title', 'Bảo hành chính hãng')}</h4>
                                <p className="text-xs text-zinc-500">{t('warranty_desc', 'Cam kết 100%')}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-4 bg-zinc-50/50 rounded-2xl border border-zinc-100">
                            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                                <Truck size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-sm text-zinc-900">{t('delivery_title', 'Giao hàng nhanh')}</h4>
                                <p className="text-xs text-zinc-500">{t('delivery_desc', 'Toàn quốc')}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
