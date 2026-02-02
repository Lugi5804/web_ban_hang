import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Footer() {
    const { t } = useTranslation();

    return (
        <footer className="bg-white/50 backdrop-blur-md border-t border-zinc-200 py-12">
            <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="col-span-1 md:col-span-2">
                    <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">LUONGXEOM SHOP</h2>
                    <p className="text-zinc-500 max-w-sm">
                        {t('footer_desc')}
                    </p>
                </div>
                <div>
                    <h3 className="font-bold mb-4 uppercase text-blue-900 text-sm">{t('footer_links')}</h3>
                    <ul className="space-y-2 text-zinc-600">
                        <li><a href="/products" className="hover:text-blue-600 transition-colors">{t('nav_products')}</a></li>
                        <li><a href="/news" className="hover:text-blue-600 transition-colors">{t('nav_news')}</a></li>
                        <li><a href="/about" className="hover:text-blue-600 transition-colors">{t('footer_about')}</a></li>
                    </ul>
                </div>
                <div>
                    <h3 className="font-bold mb-4 uppercase text-blue-900 text-sm">{t('footer_support')}</h3>
                    <ul className="space-y-2 text-zinc-600">
                        <li><a href="/policy" className="hover:text-blue-600 transition-colors">{t('footer_warranty_policy')}</a></li>
                        <li><a href="/shipping" className="hover:text-blue-600 transition-colors">{t('footer_shipping')}</a></li>
                        <li><a href="/contact" className="hover:text-blue-600 transition-colors">{t('nav_contact')}</a></li>
                    </ul>
                </div>
            </div>
            <div className="container mx-auto px-4 mt-12 pt-8 border-t border-zinc-100 text-center text-zinc-400 text-sm">
                © 2026 Luongxeom Shop. {t('footer_rights')}
            </div>
        </footer>
    );
}
