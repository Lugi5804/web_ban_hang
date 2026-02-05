'use client';

import React, { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';
import {
    BarChart3, Box, Newspaper, Settings, Users,
    Plus, Search, Edit2, Trash2, ExternalLink,
    ShoppingBag, CheckCircle, Clock, XCircle, Truck, Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const getDirectDriveLink = (url: string) => {
    if (!url) return url;
    if (url.includes('drive.google.com')) {
        const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
            return `https://drive.google.com/uc?id=${match[1]}`;
        }
    }
    return url;
};


interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    category_id: number;
}

interface News {
    id: number;
    title: string;
    author: string;
    created_at: string;
}

interface Order {
    id: number;
    user_email: string;
    total_amount: number;
    status: string;
    address: string;
    phone: string;
    created_at: string;
}

interface User {
    id: number;
    email: string;
    full_name: string;
    is_admin: boolean;
}

interface Supplier {
    id: number;
    name: string;
    logo_url: string;
    website_url?: string;
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState<Product[]>([]);
    const [news, setNews] = useState<News[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [config, setConfig] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<number | string>('all');
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    const tabs = [
        { id: 'stats', label: 'Thống kê', icon: BarChart3 },
        { id: 'orders', label: 'Đơn hàng', icon: ShoppingBag },
        { id: 'products', label: 'Sản phẩm', icon: Box },
        { id: 'news', label: 'Tin tức', icon: Newspaper },
        { id: 'suppliers', label: 'Nhà cung cấp', icon: Truck },
        { id: 'users', label: 'Thành viên', icon: Users },
        { id: 'settings', label: 'Cài đặt', icon: Settings },
    ];

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                if (activeTab === 'products') {
                    const res = await fetch('/api/products');
                    if (res.ok) setProducts(await res.json());
                    const catRes = await fetch('/api/categories');
                    if (catRes.ok) setCategories(await catRes.json());
                } else if (activeTab === 'news') {
                    const res = await fetch('/api/news');
                    if (res.ok) setNews(await res.json());
                } else if (activeTab === 'orders') {
                    const res = await fetch('/api/admin/orders');
                    if (res.ok) setOrders(await res.json());
                } else if (activeTab === 'users') {
                    const res = await fetch('/api/users');
                    if (res.ok) setUsers(await res.json());
                } else if (activeTab === 'suppliers') {
                    const res = await fetch('/api/suppliers');
                    if (res.ok) setSuppliers(await res.json());
                } else if (activeTab === 'settings') {
                    const res = await fetch('/api/config');
                    if (res.ok) setConfig(await res.json());
                }
            } catch (error: any) {
                console.error("Failed to fetch data:", error);
                alert(`Lỗi khi tải dữ liệu: ${error.message}`);
            } finally {
                setLoading(false);
            }
        };

        const resCheck = (res: Response, tab: string) => {
            if (!res.ok) {
                res.json().then(data => {
                    alert(`Lỗi tải tab ${tab}: ${data.detail || res.statusText}`);
                }).catch(() => {
                    alert(`Lỗi tải tab ${tab}: ${res.statusText}`);
                });
                return false;
            }
            return true;
        };


        if (['products', 'news', 'orders', 'users', 'suppliers', 'settings'].includes(activeTab)) {
            fetchData();
        }
    }, [activeTab]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null); // Type loose for simplicity in this mixed form
    const [formData, setFormData] = useState<any>({});

    const openModal = (item: any = null) => {
        setEditingItem(item);
        setFormData(item || {}); // If item exists, fill form, else empty
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
        setFormData({});
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        let val: any = value;
        if (type === 'number') {
            val = value === '' ? 0 : Number(value);
        }
        setFormData((prev: any) => ({ ...prev, [name]: val }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const isEdit = !!editingItem;
        let endpoint = '';
        if (activeTab === 'products') endpoint = '/api/products';
        else if (activeTab === 'news') endpoint = '/api/news';
        else if (activeTab === 'users') endpoint = '/api/users';
        else if (activeTab === 'suppliers') endpoint = '/api/suppliers';
        else if (activeTab === 'orders') endpoint = '/api/orders';

        const url = isEdit ? `${endpoint}/${editingItem.id}` : endpoint;
        const method = isEdit ? 'PUT' : 'POST';

        // Prepare data - ensure types are correct
        const dataToSave = { ...formData };

        // Auto-generate slug if missing for products/news
        if ((activeTab === 'products' || activeTab === 'news') && !dataToSave.slug && dataToSave.name) {
            dataToSave.slug = dataToSave.name.toLowerCase()
                .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                .replace(/đ/g, "d").replace(/Đ/g, "d")
                .replace(/[^a-z0-9\s-]/g, "")
                .trim()
                .replace(/\s+/g, "-");
        }

        // Ensure numbers
        if (activeTab === 'products') {
            if (dataToSave.price) dataToSave.price = Number(dataToSave.price);
            if (dataToSave.stock !== undefined) dataToSave.stock = Number(dataToSave.stock);
            if (dataToSave.category_id) dataToSave.category_id = Number(dataToSave.category_id);
        }

        const payload = JSON.stringify(dataToSave);
        const payloadSize = new Blob([payload]).size;

        if (payloadSize > 4 * 1024 * 1024) { // 4MB warn
            alert("Dữ liệu quá lớn (do ảnh chất lượng cao)! Vui lòng chọn ảnh nhỏ hơn (< 3MB) để đảm bảo có thể lưu lên máy chủ.");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: payload,
            });

            if (res.ok) {
                // Refresh data
                const refreshRes = await fetch(endpoint);
                const newData = await refreshRes.json();
                if (activeTab === 'products') setProducts(newData);
                else if (activeTab === 'news') setNews(newData);
                else if (activeTab === 'users') setUsers(newData);
                else if (activeTab === 'suppliers') setSuppliers(newData);
                else if (activeTab === 'orders') setOrders(newData);
                closeModal();
                alert("Đã lưu thành công!");
            } else {
                const errorData = await res.json().catch(() => ({}));
                let errorMsg = errorData.detail || 'Vui lòng thử lại sau';
                if (Array.isArray(errorMsg)) {
                    errorMsg = errorMsg.map(err => `${err.loc.join('.')}: ${err.msg}`).join('\n');
                }
                alert(`Lỗi khi lưu dữ liệu:\n${errorMsg}`);
            }
        } catch (error: any) {
            console.error("Save error:", error);
            alert(`Lỗi kết nối: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        const isDelete = confirm("Bạn có chắc chắn muốn xóa không?");
        if (!isDelete) return;
        setLoading(true);

        let endpoint = '';
        if (activeTab === 'products') endpoint = '/api/products';
        else if (activeTab === 'news') endpoint = '/api/news';
        else if (activeTab === 'users') endpoint = '/api/users';
        else if (activeTab === 'suppliers') endpoint = '/api/suppliers';
        else if (activeTab === 'orders') endpoint = '/api/orders';

        try {
            const res = await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
            if (res.ok) {
                // Refresh data
                const refreshRes = await fetch(endpoint);
                const newData = await refreshRes.json();
                if (activeTab === 'products') setProducts(newData);
                else if (activeTab === 'news') setNews(newData);
                else if (activeTab === 'users') setUsers(newData);
                else if (activeTab === 'suppliers') setSuppliers(newData);
                else if (activeTab === 'orders') setOrders(newData);
            } else {
                alert("Lỗi khi xóa dữ liệu");
            }
        } catch (error) {
            console.error("Delete error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateOrderStatus = async (orderId: number, status: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/orders/${orderId}/status?status=${status}`, { method: 'PUT' });
            if (res.ok) {
                const refreshRes = await fetch('/api/admin/orders');
                setOrders(await refreshRes.json());
            }
        } catch (error) {
            console.error("Update status error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    };

    const handleQRUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        if (!file.type.startsWith('image/')) {
            alert("Vui lòng chọn tệp hình ảnh");
            return;
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            alert("Ảnh quá lớn! Vui lòng chọn ảnh < 5MB để lưu vào hệ thống.");
            return;
        }

        setUploading(true);
        try {
            const base64Data = await fileToBase64(file);
            setConfig({ ...config, qr_url: base64Data });
            alert("Đã tải ảnh mã QR lên! Đừng quên nhấn 'Lưu cài đặt' ở phía dưới!");
        } catch (err: any) {
            console.error("Upload error:", err);
            alert(`Lỗi khi xử lý mã QR: ${err.message}`);
        } finally {
            setUploading(false);
        }
    };

    const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert("Vui lòng chọn tệp hình ảnh");
            return;
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB limit for product photos
            alert("Ảnh sản phẩm quá lớn! Vui lòng chọn ảnh < 5MB.");
            return;
        }

        setUploading(true);
        try {
            const base64Data = await fileToBase64(file);
            setFormData({ ...formData, image_url: base64Data });
            alert("Đã tải ảnh sản phẩm lên!");
        } catch (err: any) {
            console.error("Upload error:", err);
            alert(`Lỗi khi xử lý ảnh: ${err.message}`);
        } finally {
            setUploading(false);
        }
    };

    const handleSaveConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
            });
            if (res.ok) {
                alert("Đã lưu cài đặt");
            }
        } catch (error) {
            console.error("Save config error:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                            <h2 className="text-xl font-black">
                                {editingItem ? 'Cập nhật' : 'Thêm mới'} {
                                    activeTab === 'products' ? 'Sản phẩm' :
                                        activeTab === 'news' ? 'Tin tức' :
                                            activeTab === 'users' ? 'Thành viên' :
                                                activeTab === 'suppliers' ? 'Nhà cung cấp' :
                                                    activeTab === 'orders' ? 'Đơn hàng' : ''
                                }
                            </h2>
                            <button onClick={closeModal} className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white">✕</button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            {activeTab === 'products' ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Tên sản phẩm</label>
                                        <input required name="name" value={formData.name || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="VD: Công tắc..." />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Slug (URL)</label>
                                            <input required name="slug" value={formData.slug || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="cong-tac-..." />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Giá (VNĐ)</label>
                                            <input required type="number" name="price" value={formData.price || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="0" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Ảnh sản phẩm (URL hoặc tải lên)</label>
                                        <div className="flex gap-2">
                                            <input required name="image_url" value={formData.image_url || ''} onChange={handleInputChange} className="flex-1 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="https://..." />
                                            <label className="px-4 py-3 bg-blue-600 text-white rounded-xl font-bold cursor-pointer hover:bg-blue-700 transition flex items-center justify-center">
                                                {uploading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                                                <input type="file" className="hidden" accept="image/*" onChange={handleProductImageUpload} disabled={uploading} />
                                            </label>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Kho</label>
                                            <input required type="number" name="stock" value={formData.stock || 0} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Loại sản phẩm</label>
                                            <div className="flex gap-2">
                                                <select
                                                    required
                                                    name="category_id"
                                                    value={formData.category_id || ''}
                                                    onChange={handleInputChange}
                                                    className="flex-1 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                                                >
                                                    <option value="">Chọn loại...</option>
                                                    {categories.map(cat => (
                                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsAddingCategory(true)}
                                                    className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700"
                                                    title="Thêm loại mới"
                                                >
                                                    <Plus size={20} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {isAddingCategory && (
                                        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-bold">Thêm loại mới</span>
                                                <button type="button" onClick={() => setIsAddingCategory(false)} className="text-zinc-400 hover:text-red-500">✕</button>
                                            </div>
                                            <div className="flex gap-2">
                                                <input
                                                    autoFocus
                                                    placeholder="Tên loại mới..."
                                                    value={newCategoryName}
                                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                                    className="flex-1 p-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        const name = newCategoryName.trim();
                                                        if (!name) return;
                                                        setLoading(true);
                                                        try {
                                                            const res = await fetch('/api/categories', {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify({ name })
                                                            });
                                                            if (res.ok) {
                                                                const newCat = await res.json();
                                                                // Use functional updates to ensure we have the latest state
                                                                setCategories((prev: any[]) => [...prev, newCat]);
                                                                setFormData((prev: any) => ({ ...prev, category_id: newCat.id }));
                                                                setNewCategoryName('');
                                                                setIsAddingCategory(false);
                                                            } else {
                                                                const error = await res.json().catch(() => ({ detail: "Không thể thêm loại" }));
                                                                alert(`Lỗi: ${error.detail}`);
                                                            }
                                                        } catch (err) {
                                                            alert("Lỗi kết nối khi thêm loại");
                                                        } finally {
                                                            setLoading(false);
                                                        }
                                                    }}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold disabled:opacity-50"
                                                    disabled={loading}
                                                >
                                                    {loading ? '...' : 'Thêm'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/20">
                                        <input
                                            type="checkbox"
                                            id="is_featured"
                                            name="is_featured"
                                            checked={!!formData.is_featured}
                                            onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                                            className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-600"
                                        />
                                        <label htmlFor="is_featured" className="text-sm font-bold text-blue-800 dark:text-blue-300 cursor-pointer">
                                            Sản phẩm nổi bật (Hiển thị ở mục đầu trang chủ)
                                        </label>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Mô tả</label>
                                        <textarea required name="description" value={formData.description || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-24" placeholder="Mô tả sản phẩm..."></textarea>
                                    </div>
                                </>
                            ) : activeTab === 'news' ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Tiêu đề</label>
                                        <input required name="title" value={formData.title || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="Tiêu đề bài viết..." />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Slug (URL)</label>
                                        <input required name="slug" value={formData.slug || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="tieu-de-bai-viet" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Ảnh Thumbnail (URL)</label>
                                        <input required name="thumbnail_url" value={formData.thumbnail_url || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="https://..." />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Tác giả</label>
                                        <input required name="author" value={formData.author || 'Admin'} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Nội dung</label>
                                        <textarea required name="content" value={formData.content || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-32" placeholder="Nội dung bài viết..."></textarea>
                                    </div>
                                </>
                            ) : activeTab === 'users' ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Họ tên</label>
                                        <input required name="full_name" value={formData.full_name || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="Nguyễn Văn A" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Email</label>
                                        <input required type="email" name="email" value={formData.email || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="email@example.com" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Số điện thoại</label>
                                        <input name="phone" value={formData.phone || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="090..." />
                                    </div>
                                    {!editingItem && (
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Mật khẩu</label>
                                            <input required type="password" name="hashed_password" value={formData.hashed_password || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" placeholder="******" />
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Vai trò</label>
                                        <select name="is_admin" value={formData.is_admin ? "true" : "false"} onChange={(e) => setFormData({ ...formData, is_admin: e.target.value === "true" })} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                                            <option value="false">MEMBER</option>
                                            <option value="true">ADMIN</option>
                                        </select>
                                    </div>
                                </>
                            ) : activeTab === 'orders' ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Email khách hàng</label>
                                        <input required name="user_email" value={formData.user_email || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Số điện thoại</label>
                                            <input name="phone" value={formData.phone || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Tổng tiền</label>
                                            <input type="number" name="total_amount" value={formData.total_amount || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Trạng thái</label>
                                        <select name="status" value={formData.status || 'pending'} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Địa chỉ</label>
                                        <textarea name="address" value={formData.address || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-20"></textarea>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Tên nhà cung cấp</label>
                                        <input required name="name" value={formData.name || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Logo URL</label>
                                        <input required name="logo_url" value={formData.logo_url || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Website URL</label>
                                        <input name="website_url" value={formData.website_url || ''} onChange={handleInputChange} className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
                                    </div>
                                </>
                            )}
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={closeModal} className="px-6 py-3 rounded-xl font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800">Hủy</button>
                                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-blue-900/20 hover:bg-blue-700">Lưu thay đổi</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Sidebar */}
            <aside className="w-72 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-200 dark:border-zinc-800 p-8 space-y-12">
                <div className="text-2xl font-black italic tracking-tighter text-blue-600">ADMIN PANEL</div>

                <nav className="space-y-4">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all",
                                activeTab === tab.id
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-50 dark:shadow-blue-900/20"
                                    : "text-zinc-500 dark:text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10"
                            )}
                        >
                            <tab.icon size={18} /> {tab.label}
                        </button>
                    ))}
                </nav>

                <div className="pt-24">
                    <button className="w-full py-4 border border-zinc-300 dark:border-zinc-700 rounded-2xl text-sm font-bold text-zinc-500 hover:text-white hover:bg-zinc-900 dark:hover:bg-zinc-700 transition-colors">
                        Đăng xuất
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-12 overflow-auto">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-4xl font-black mb-2">{tabs.find(t => t.id === activeTab)?.label}</h1>
                        <p className="text-zinc-500 text-sm">Quản lý nội dung hệ thống</p>
                    </div>
                    {(activeTab === 'products' || activeTab === 'news' || activeTab === 'suppliers' || activeTab === 'users') && (
                        <button onClick={() => openModal()} className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition">
                            <Plus size={20} /> Thêm mới
                        </button>
                    )}
                </div>

                {/* Content Area */}
                <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-xl overflow-hidden border border-zinc-100 dark:border-zinc-800 min-h-[500px]">
                    {loading ? (
                        <div className="p-12 text-center text-zinc-500">Đang tải dữ liệu...</div>
                    ) : (
                        <>
                            {activeTab === 'products' && (
                                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex flex-wrap gap-4 items-center bg-zinc-50/50 dark:bg-zinc-800/20">
                                    <div className="relative flex-1 min-w-[200px]">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm sản phẩm..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all"
                                        />
                                    </div>
                                    <select
                                        value={filterCategory}
                                        onChange={(e) => setFilterCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                                        className="px-6 py-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all min-w-[180px]"
                                    >
                                        <option value="all">Tất cả loại</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                    {(searchTerm || filterCategory !== 'all') && (
                                        <button
                                            onClick={() => { setSearchTerm(''); setFilterCategory('all'); }}
                                            className="text-sm font-bold text-zinc-500 hover:text-red-500 transition-colors"
                                        >
                                            Đặt lại
                                        </button>
                                    )}
                                </div>
                            )}

                            {activeTab === 'products' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tên sản phẩm</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Phân loại</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Giá</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Kho</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {(() => {
                                            const filteredProducts = products.filter(p => {
                                                const category = categories.find(c => c.id === p.category_id);
                                                const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                    (category?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
                                                const matchesCategory = filterCategory === 'all' || p.category_id === filterCategory;
                                                return matchesSearch && matchesCategory;
                                            });

                                            if (filteredProducts.length === 0) {
                                                return (
                                                    <tr>
                                                        <td colSpan={5} className="px-8 py-12 text-center text-zinc-500 italic">
                                                            Không tìm thấy sản phẩm nào khớp với bộ lọc
                                                        </td>
                                                    </tr>
                                                );
                                            }

                                            return filteredProducts.map((product: any) => {
                                                const category = categories.find(c => c.id === product.category_id);
                                                return (
                                                    <tr key={product.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-4">
                                                                <img
                                                                    src={getDirectDriveLink(product.image_url)}
                                                                    alt={product.name}
                                                                    className="w-12 h-12 object-cover rounded-lg border bg-zinc-50"
                                                                    onError={(e) => (e.currentTarget.src = 'https://placehold.co/100x100?text=No+Image')}
                                                                />
                                                                <span className="font-bold">{product.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-[10px] font-black uppercase text-zinc-500 tracking-tight">
                                                                {category?.name || 'Chưa phân loại'}
                                                            </span>
                                                        </td>
                                                        <td className="px-8 py-6 text-blue-600 font-bold">{product.price.toLocaleString()}đ</td>
                                                        <td className="px-8 py-6">{product.stock}</td>
                                                        <td className="px-8 py-6 text-right space-x-2">
                                                            <button onClick={() => openModal(product)} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                            <button onClick={() => handleDelete(product.id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                        </td>
                                                    </tr>
                                                );
                                            });
                                        })()}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'news' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tiêu đề</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tác giả</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {news.map((item) => (
                                            <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-8 py-6 font-bold">{item.title}</td>
                                                <td className="px-8 py-6">{item.author}</td>
                                                <td className="px-8 py-6 text-right space-x-2">
                                                    <button onClick={() => openModal(item)} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'orders' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">ID</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Khách hàng</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tổng tiền</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Trạng thái</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {orders.map((order) => (
                                            <tr key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-8 py-6 font-bold">#{order.id}</td>
                                                <td className="px-8 py-6">
                                                    <div className="font-bold">{order.user_email}</div>
                                                    <div className="text-xs text-zinc-500">{order.phone}</div>
                                                </td>
                                                <td className="px-8 py-6 text-blue-600 font-bold">{order.total_amount.toLocaleString()}đ</td>
                                                <td className="px-8 py-6">
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                                                        order.status === 'completed' ? "bg-green-100 text-green-700" :
                                                            order.status === 'pending' ? "bg-yellow-100 text-yellow-700" :
                                                                "bg-zinc-100 text-zinc-700"
                                                    )}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right space-x-2">
                                                    {order.status === 'pending' && (
                                                        <button onClick={() => handleUpdateOrderStatus(order.id, 'completed')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Duyệt đã thanh toán">
                                                            <CheckCircle size={18} />
                                                        </button>
                                                    )}
                                                    <button onClick={() => openModal(order)} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors" title="Sửa đơn hàng">
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button onClick={() => handleDelete(order.id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors" title="Xóa đơn hàng">
                                                        <Trash2 size={16} />
                                                    </button>
                                                    <button onClick={() => alert(JSON.stringify(order, null, 2))} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors">
                                                        <ExternalLink size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'users' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">ID</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Họ tên</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Email</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Vai trò</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-8 py-12 text-center text-zinc-500 font-bold italic">
                                                    Không có người dùng nào. Vui lòng thêm mới hoặc chạy seed-admin.
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((user) => (
                                                <tr key={user.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                    <td className="px-8 py-6 font-bold">{user.id}</td>
                                                    <td className="px-8 py-6 font-bold">{user.full_name}</td>
                                                    <td className="px-8 py-6">{user.email}</td>
                                                    <td className="px-8 py-6">
                                                        <span className={cn(
                                                            "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                                                            user.is_admin ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                                                        )}>
                                                            {user.is_admin ? 'ADMIN' : 'MEMBER'}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6 text-right space-x-2">
                                                        <button onClick={() => openModal(user)} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                        <button onClick={() => handleDelete(user.id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'suppliers' && (
                                <table className="w-full">
                                    <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Logo</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Tên nhà cung cấp</th>
                                            <th className="px-8 py-4 text-left text-xs font-black uppercase text-zinc-500 tracking-wider">Website</th>
                                            <th className="px-8 py-4 text-right text-xs font-black uppercase text-zinc-500 tracking-wider">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {suppliers.map((s) => (
                                            <tr key={s.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                                <td className="px-8 py-6">
                                                    <img src={s.logo_url} alt={s.name} className="w-10 h-10 object-contain bg-white rounded-lg border p-1" />
                                                </td>
                                                <td className="px-8 py-6 font-bold">{s.name}</td>
                                                <td className="px-8 py-6 text-zinc-500">{s.website_url || '-'}</td>
                                                <td className="px-8 py-6 text-right space-x-2">
                                                    <button onClick={() => openModal(s)} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDelete(s.id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'settings' && (
                                <form onSubmit={handleSaveConfig} className="p-12 space-y-8 max-w-2xl mx-auto">
                                    <h3 className="text-2xl font-black mb-8">Thông tin website</h3>
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Thông tin liên hệ (Địa chỉ/SĐT)</label>
                                            <textarea
                                                className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-24"
                                                value={config.contact_info || ''}
                                                onChange={(e) => setConfig({ ...config, contact_info: e.target.value })}
                                                placeholder="VD: 123 Đường ABC, Quận X..."
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Thông tin thanh toán (Ngân hàng/STK)</label>
                                            <textarea
                                                className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-32"
                                                value={config.payment_info || ''}
                                                onChange={(e) => setConfig({ ...config, payment_info: e.target.value })}
                                                placeholder="VD: Vietcombank - 123456789 - LUONG VAN A"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">Ảnh mã QR thanh toán</label>
                                            <div className="flex items-center gap-6">
                                                {config.qr_url && (
                                                    <img src={config.qr_url} alt="QR Code" className="w-32 h-32 object-contain border rounded-2xl bg-white" />
                                                )}
                                                <label className="px-6 py-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-sm font-bold cursor-pointer hover:bg-zinc-200 transition-colors">
                                                    {config.qr_url ? 'Thay đổi mã QR' : 'Tải lên mã QR'}
                                                    <input type="file" className="hidden" accept="image/*" onChange={handleQRUpload} disabled={uploading} />
                                                </label>
                                                {uploading && <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-8">
                                        <button type="submit" className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200 dark:shadow-blue-900/20 hover:bg-blue-700 transition">
                                            Lưu cấu hình
                                        </button>
                                    </div>
                                </form>
                            )}

                            {activeTab === 'stats' && (
                                <div className="p-12 text-center text-zinc-400 italic">
                                    Tính năng thống kê đang phát triển...
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
