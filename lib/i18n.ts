import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    vi: {
        translation: {
            "nav_home": "Trang chủ",
            "nav_products": "Sản phẩm",
            "nav_news": "Tin tức",
            "nav_contact": "Liên hệ",
            "hero_title": "Nâng Tầm Không Gian Với Thiết Bị Điện Thông Minh",
            "hero_subtitle": "Khám phá bộ sưu tập thiết bị điện hiện đại, tinh tế và bền bỉ.",
            "add_to_cart": "Thêm vào giỏ",
            "buy_now": "Mua ngay"
        }
    },
    en: {
        translation: {
            "nav_home": "Home",
            "nav_products": "Products",
            "nav_news": "News",
            "nav_contact": "Contact",
            "hero_title": "Elevate Your Space With Smart Electrical Devices",
            "hero_subtitle": "Discover modern, sophisticated, and durable electrical collections.",
            "add_to_cart": "Add to cart",
            "buy_now": "Buy now"
        }
    },
    zh: {
        translation: {
            "nav_home": "首页",
            "nav_products": "产品",
            "nav_news": "新闻",
            "nav_contact": "联系我们",
            "hero_title": "用智能电气设备提升您的空间",
            "hero_subtitle": "发现现代、精致且耐用的电气集合。",
            "add_to_cart": "加入购物车",
            "buy_now": "立即购买"
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'vi',
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
