'use client';

import React from 'react';
import { motion } from 'framer-motion';

const suppliers = [
    { name: 'Panasonic', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Panasonic_logo.svg' },
    { name: 'Schneider', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Schneider_Electric_2007.svg' },
    { name: 'Philips', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Philips_logo.svg' },
    { name: 'Mitsubishi', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Mitsubishi_logo.svg' },
    { name: 'Sino', logo: 'https://via.placeholder.com/150x50?text=SINO' },
    { name: 'Rạng Đông', logo: 'https://via.placeholder.com/150x50?text=RANG+DONG' },
];

export default function SupplierMarquee() {
    return (
        <div className="py-12 bg-slate-50 border-y border-zinc-200 overflow-hidden">
            <div className="container mx-auto px-4 mb-8 text-center">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Đối tác tin cậy</h3>
            </div>

            <div className="relative flex overflow-x-hidden group">
                <motion.div
                    animate={{ x: [0, -1000] }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="flex items-center gap-16 whitespace-nowrap px-8"
                >
                    {[...suppliers, ...suppliers].map((s, i) => (
                        <div key={i} className="grayscale hover:grayscale-0 transition-all opacity-50 hover:opacity-100 h-10 w-40 flex items-center justify-center">
                            <img src={s.logo} alt={s.name} className="max-h-full max-w-full object-contain" />
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}
