'use client';

import { useEffect, useState } from 'react';
import { BookMarked, Quote, Loader2 } from 'lucide-react';

interface Vocab {
    id: number;
    word: string;
    meaning: string;
    example: string;
}

export default function VocabPage() {
    const [vocabs, setVocabs] = useState<Vocab[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/vocab')
            .then((res) => res.json())
            .then((data) => {
                setVocabs(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching vocab:', err);
                setLoading(false);
            });
    }, []);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-slate-500">Loading your vocabulary...</span>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="space-y-2">
                <h2 className="text-4xl font-bold tracking-tight">Vocabulary Bank</h2>
                <p className="text-slate-500">Learn essential words to boost your English fluency.</p>
            </div>

            <div className="grid gap-6">
                {vocabs.map((v) => (
                    <div key={v.id} className="group p-8 border border-slate-100 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900 hover:shadow-xl transition shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                            <h3 className="text-3xl font-bold text-slate-800 dark:text-white group-hover:text-blue-600 transition tracking-tight">
                                {v.word}
                            </h3>
                            <BookMarked className="text-slate-200 dark:text-zinc-700 w-8 h-8" />
                        </div>
                        <p className="text-xl font-medium text-slate-600 dark:text-zinc-300 mb-6">
                            {v.meaning}
                        </p>
                        <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl italic text-slate-500 dark:text-zinc-400 border-l-4 border-blue-500">
                            <Quote className="w-5 h-5 text-blue-500 shrink-0" />
                            <p>&quot;{v.example}&quot;</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
