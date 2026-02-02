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
            "hero_btn": "Mua sắm ngay",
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
            "return_desc": "Lỗi từ nhà sản xuất",
            "feat_fast": "Nhanh chóng",
            "feat_fast_desc": "Giao hàng thần tốc trong 2h",
            "feat_genuine": "Chính hãng",
            "feat_genuine_desc": "Cam kết 100% hàng thật",
            "feat_free": "Miễn phí",
            "feat_free_desc": "Cho đơn hàng trên 2 triệu",
            "feat_diverse": "Đa dạng",
            "feat_diverse_desc": "Hơn 1000+ sản phẩm",
            "featured_products": "Sản Phẩm Nổi Bật",
            "featured_products_desc": "Những thiết bị được ưa chuộng nhất tháng này",
            "view_all": "Xem tất cả",
            "search_placeholder": "Tìm kiếm sản phẩm, tin tức...",
            "search_no_results": "Không tìm thấy kết quả",
            "search_searching": "Đang tìm...",
            "search_popular": "Tìm kiếm phổ biến",
            "news_title": "Tin tức mới nhất",
            "my_profile": "Trang cá nhân",
            "order_history": "Lịch sử đơn hàng",
            "logout": "Đăng xuất"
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
            "hero_btn": "Shop Now",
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
            "return_desc": "Manufacturer defect",
            "feat_fast": "Fast Delivery",
            "feat_fast_desc": "Express delivery in 2 hours",
            "feat_genuine": "Genuine",
            "feat_genuine_desc": "100% genuine guaranteed",
            "feat_free": "Free Shipping",
            "feat_free_desc": "For orders over 2 million",
            "feat_diverse": "Diverse",
            "feat_diverse_desc": "Over 1000+ products",
            "featured_products": "Featured Products",
            "featured_products_desc": "The most popular devices this month",
            "view_all": "View all",
            "search_placeholder": "Search products, news...",
            "search_no_results": "No results found",
            "search_searching": "Searching...",
            "search_popular": "Popular Searches",
            "news_title": "Latest News",
            "my_profile": "My Profile",
            "order_history": "Order History",
            "logout": "Logout"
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
            "hero_btn": "现在去购物",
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
            "return_desc": "厂家瑕疵",
            "feat_fast": "快速送达",
            "feat_fast_desc": "2小时内极速送达",
            "feat_genuine": "正品保证",
            "feat_genuine_desc": "100% 正品承诺",
            "feat_free": "免费送货",
            "feat_free_desc": "订单满200万免运费",
            "feat_diverse": "多样化",
            "feat_diverse_desc": "超过1000+款产品",
            "featured_products": "热门产品",
            "featured_products_desc": "本月最受欢迎的设备",
            "view_all": "查看全部",
            "search_placeholder": "搜索产品、新闻...",
            "search_no_results": "未找到结果",
            "search_searching": "搜索中...",
            "search_popular": "热门搜索",
            "news_title": "最新新闻",
            "my_profile": "个人主页",
            "order_history": "历史订单",
            "logout": "注销"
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
