'use client';

import React from 'react';
import { Inter } from 'next/font/google';
import "./globals.css";
import ClientLayout from '@/components/ClientLayout';

import { useTranslation } from 'react-i18next';
import "@/lib/i18n";

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const { i18n } = useTranslation();

    return (
        <html lang={i18n.language?.split('-')[0] || 'vi'} className="scroll-smooth">
            <body className={`${inter.className} antialiased bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 min-h-screen flex flex-col`}>
                <ClientLayout>
                    {children}
                </ClientLayout>
            </body>
        </html>
    );
}
