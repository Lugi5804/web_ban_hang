'use client';

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function I18nLanguageSync() {
    const { i18n } = useTranslation();

    useEffect(() => {
        const lang = i18n.language?.split('-')[0] || 'vi';
        document.documentElement.lang = lang;
    }, [i18n.language]);

    return null;
}
