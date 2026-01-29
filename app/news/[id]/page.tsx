'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Calendar, User, Share2 } from 'lucide-react';

export default function NewsDetail() {
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <Link href="/news" className="inline-flex items-center gap-2 text-zinc-500 hover:text-blue-600 font-bold mb-8 transition-colors">
                <ArrowLeft size={18} /> Quay lại tin tức
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-12"
            >
                <div className="space-y-6">
                    <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-blue-600">
                        <span>Hướng dẫn</span>
                        <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full" />
                        <span className="text-zinc-500">25/01/2026</span>
                    </div>
                    <h1 className="text-5xl font-black leading-tight tracking-tighter">
                        Cách lựa chọn ổ cắm thông minh cho ngôi nhà hiện đại
                    </h1>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-zinc-200 rounded-full overflow-hidden" />
                        <div>
                            <p className="font-bold">Luongxeom Admin</p>
                            <p className="text-xs text-zinc-500 text-sm">Chuyên gia hệ thống điện</p>
                        </div>
                    </div>
                </div>

                <div className="aspect-video w-full rounded-[3rem] overflow-hidden bg-zinc-100">
                    <img
                        src="https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=1200"
                        className="w-full h-full object-cover"
                        alt="News Thumbnail"
                    />
                </div>

                <div className="prose prose-zinc prose-lg dark:prose-invert max-w-none">
                    <p className="text-xl leading-relaxed text-zinc-600 dark:text-zinc-400 italic">
                        "Trong thời đại 4.0, thiết bị điện không chỉ đơn thuần là công cụ cung cấp năng lượng mà còn là trái tim của hệ thống smart home."
                    </p>
                    <p>
                        Việc lựa chọn ổ cắm thông minh phù hợp không chỉ giúp bạn kiểm soát thiết bị điện từ xa thông qua smartphone mà còn mang lại khả năng tối ưu hóa điện năng tiêu thụ, bảo vệ thiết bị điện trong nhà khỏi các sự cố chập cháy.
                    </p>
                    <h3>1. Xác định nhu cầu sử dụng</h3>
                    <p>
                        Trước khi mua, hãy xác định bạn cần điều khiển bao nhiêu thiết bị và vị trí lắp đặt ở đâu. Các loại ổ cắm âm tường thường mang lại thẩm mỹ cao hơn trong khi ổ cắm rời lại linh hoạt cho việc di chuyển.
                    </p>
                    <h3>2. Khả năng kết nối</h3>
                    <p>
                        Hầu hết các ổ cắm hiện nay sử dụng kết nối Wi-Fi hoặc Zigbee. Nếu bạn có hệ thống nhà thông minh Hub, hãy ưu tiên Zigbee để giảm tải cho đường truyền Wi-Fi của gia đình.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
