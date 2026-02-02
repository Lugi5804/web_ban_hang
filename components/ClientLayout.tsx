'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import '@/lib/i18n';
import I18nProvider from '@/components/I18nProvider';
import AIChat from '@/components/AIChat'; // Added import for AIChat
import { AnimatePresence } from 'framer-motion'; // Added import for AnimatePresence

export default function ClientLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    if (isAdmin) {
        return <>{children}</>;
    }

    return (
        <I18nProvider>
            <Header />
            <main className="flex-grow pt-24 lg:pt-32">
                {children}
            </main>
            <Footer />
            <AIChat />
        </I18nProvider>
    );
}
