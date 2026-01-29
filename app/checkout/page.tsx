'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, QrCode, Building2, CreditCard, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function Checkout() {
    const [step, setStep] = useState(1);
    const totalAmount = 1090000; // Mock total

    // VietQR generation simulation (Mock URL)
    const qrUrl = `https://img.vietqr.io/image/vcb-0001000xxxx-compact.png?amount=${totalAmount}&addInfo=Payment%20LS${Date.now()}`;

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="mb-12 flex items-center justify-between">
                <h1 className="text-4xl font-black">Thanh Toán</h1>
                <div className="flex items-center gap-2 text-sm font-bold">
                    <span className={step >= 1 ? "text-blue-600" : "text-zinc-400"}>Thông tin</span>
                    <ChevronRight size={16} className="text-zinc-300" />
                    <span className={step >= 2 ? "text-blue-600" : "text-zinc-400"}>Thanh toán</span>
                    <ChevronRight size={16} className="text-zinc-300" />
                    <span className={step >= 3 ? "text-blue-600" : "text-zinc-400"}>Hoàn thành</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {step === 1 && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <h3 className="text-2xl font-bold">Địa chỉ giao hàng</h3>
                        <div className="space-y-4">
                            <input type="text" placeholder="Họ và tên" className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600" />
                            <input type="email" placeholder="Email" className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600" />
                            <input type="tel" placeholder="Số điện thoại" className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600" />
                            <textarea placeholder="Địa chỉ chi tiết" className="w-full px-6 py-4 rounded-2xl bg-zinc-50 border-none focus:ring-2 focus:ring-blue-600 h-32" />
                        </div>
                        <button
                            onClick={() => setStep(2)}
                            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200"
                        >
                            Tiếp tục đến thanh toán
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <h3 className="text-2xl font-bold">Phương thức thanh toán</h3>
                        <div className="space-y-4">
                            <div className="p-6 border-2 border-blue-600 rounded-3xl bg-blue-50/50 flex items-center gap-4">
                                <QrCode className="text-blue-600" size={32} />
                                <div>
                                    <h4 className="font-bold">Chuyển khoản qua QR Code</h4>
                                    <p className="text-xs text-zinc-500">Quét mã QR để thanh toán nhanh chóng qua App Ngân hàng</p>
                                </div>
                            </div>
                            <div className="p-6 border border-zinc-200 rounded-3xl flex items-center gap-4 opacity-50 cursor-not-allowed">
                                <Building2 className="text-zinc-400" size={32} />
                                <div>
                                    <h4 className="font-bold">Thanh toán tại quầy</h4>
                                    <p className="text-xs text-zinc-500">Sắp ra mắt</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl text-center border">
                            <img src={qrUrl} alt="Bank QR" className="w-64 h-64 mx-auto mb-6 rounded-2xl" />
                            <div className="space-y-2">
                                <p className="text-sm font-bold text-zinc-500">Số tiền cần thanh toán</p>
                                <p className="text-4xl font-black text-blue-600">{totalAmount.toLocaleString()}đ</p>
                            </div>
                        </div>

                        <button
                            onClick={() => setStep(3)}
                            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
                        >
                            Tôi đã hoàn tất chuyển khoản
                        </button>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="col-span-full text-center py-20 space-y-6"
                    >
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 className="text-green-600" size={48} />
                        </div>
                        <h2 className="text-4xl font-black">Đặt hàng thành công!</h2>
                        <p className="text-zinc-500 max-w-md mx-auto">
                            Cảm ơn bạn đã mua sắm tại Luongxeom Shop. Đơn hàng của bạn đang được xử lý và sẽ được giao đến sớm nhất.
                        </p>
                        <div className="pt-8">
                            <Link href="/">
                                <button className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-200">
                                    Về trang chủ
                                </button>
                            </Link>
                        </div>
                    </motion.div>
                )}

                {/* Order Info (Always visible except success step) */}
                {step < 3 && (
                    <aside className="bg-zinc-50 p-8 rounded-[2.5rem] h-fit">
                        <h3 className="text-xl font-bold mb-6">Tóm tắt đơn hàng</h3>
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-zinc-500">2 sản phẩm trong giỏ</span>
                                <Link href="/cart" className="text-sm text-blue-600 font-bold">Sửa</Link>
                            </div>
                            <hr />
                            <div className="flex justify-between font-black text-xl">
                                <span>Tổng tiền</span>
                                <span>{totalAmount.toLocaleString()}đ</span>
                            </div>
                        </div>
                        <div className="p-4 bg-blue-600/10 rounded-2xl border border-blue-600/20 text-blue-800 text-xs leading-relaxed">
                            <strong>Lưu ý:</strong> Sau khi quét mã, vui lòng giữ nguyên màn hình này cho đến khi nhận được thông báo xác nhận thanh toán.
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
