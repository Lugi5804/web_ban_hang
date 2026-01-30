'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import '@/lib/i18n';
import I18nProvider from '@/components/I18nProvider';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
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
        </I18nProvider>
    );
}
