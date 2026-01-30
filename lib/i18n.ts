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
            "buy_now": "Mua ngay",
            "back_to_shop": "Quay lại cửa hàng",
            "in_stock": "CÒN HÀNG",
            "product_name": "Công tắc cảm ứng thông minh 2 nút",
            "product_desc": "Sản phẩm cao cấp với mặt kính cường lực chống trầy xước, hỗ trợ điều khiển từ xa qua smartphone. Thiết kế hiện đại chuẩn châu Âu, phù hợp cho mọi không gian sống thông minh.",
            "warranty_title": "Bảo hành 24 tháng",
            "warranty_desc": "Chính hãng 100%",
            "delivery_title": "Giao hàng 2h",
            "delivery_desc": "Khu vực nội thành",
            "return_title": "Đổi trả 7 ngày",
            "return_desc": "Lỗi từ nhà sản xuất"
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
            "buy_now": "Buy now",
            "back_to_shop": "Back to shop",
            "in_stock": "IN STOCK",
            "product_name": "Smart Touch Switch 2 Buttons",
            "product_desc": "Premium product with scratch-resistant tempered glass, supports remote control via smartphone. Modern European design, suitable for any smart living space.",
            "warranty_title": "24 Months Warranty",
            "warranty_desc": "100% Genuine",
            "delivery_title": "2h Delivery",
            "delivery_desc": "Inner city area",
            "return_title": "7 Days Return",
            "return_desc": "Manufacturer defect"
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
            "buy_now": "立即购买",
            "back_to_shop": "返回商店",
            "in_stock": "有现货",
            "product_name": "智能触摸开关 2 键",
            "product_desc": "采用防刮钢化玻璃的高端产品，支持通过智能手机远程控制。现代欧洲设计，适合任何智能生活空间。",
            "warranty_title": "24个月保修",
            "warranty_desc": "100% 正品",
            "delivery_title": "2小时送达",
            "delivery_desc": "市区内",
            "return_title": "7天退换",
            "return_desc": "厂家瑕疵"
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
        },
        react: {
            useSuspense: false
        },
        detection: {
            order: ['localStorage', 'navigator'],
            caches: ['localStorage']
        }
    });

export default i18n;
