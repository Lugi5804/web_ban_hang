'use client';

import { useEffect, useState } from 'react';
import { History, Trash2, Calendar, Trophy, BarChart3, TrendingUp } from 'lucide-react';

interface HistoryItem {
    date: string;
    score: number;
    total: number;
}

export default function ProgressPage() {
    const [history, setHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem('quiz_history') || '[]');
        setHistory(data.reverse());
    }, []);

    const clearHistory = () => {
        if (confirm('Are you sure you want to clear all history?')) {
            localStorage.removeItem('quiz_history');
            setHistory([]);
        }
    };

    const totalQuizzes = history.length;
    const avgScore = totalQuizzes > 0
        ? Math.round((history.reduce((acc, curr) => acc + (curr.score / curr.total), 0) / totalQuizzes) * 100)
        : 0;

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-2">
                    <h2 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                        <TrendingUp className="text-blue-600 w-10 h-10" />
                        Learning Progress
                    </h2>
                    <p className="text-slate-500">Track your journey and see how much you&apos;ve improved.</p>
                </div>
                {history.length > 0 && (
                    <button
                        onClick={clearHistory}
                        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition font-medium"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear Data
                    </button>
                )}
            </div>

            {history.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-8 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-[2rem] shadow-sm">
                        <BarChart3 className="text-blue-600 w-8 h-8 mb-4" />
                        <p className="text-slate-500 text-sm font-medium">Total Quizzes</p>
                        <p className="text-4xl font-black">{totalQuizzes}</p>
                    </div>
                    <div className="p-8 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-[2rem] shadow-sm">
                        <Trophy className="text-orange-500 w-8 h-8 mb-4" />
                        <p className="text-slate-500 text-sm font-medium">Average Accuracy</p>
                        <p className="text-4xl font-black">{avgScore}%</p>
                    </div>
                    <div className="p-8 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-[2rem] shadow-sm">
                        <Calendar className="text-purple-500 w-8 h-8 mb-4" />
                        <p className="text-slate-500 text-sm font-medium">Recent Activity</p>
                        <p className="text-lg font-bold">{history[0]?.date ? new Date(history[0].date).toLocaleDateString() : 'None'}</p>
                    </div>
                </div>
            )}

            <div className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center gap-2">
                    <History className="w-6 h-6 text-slate-400" />
                    Quiz History
                </h3>

                {history.length === 0 ? (
                    <div className="text-center p-20 bg-slate-50 dark:bg-zinc-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-zinc-800">
                        <div className="w-20 h-20 bg-white dark:bg-zinc-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm text-slate-300">
                            <Trophy className="w-10 h-10" />
                        </div>
                        <p className="text-xl font-medium text-slate-500 mb-6">No quiz history yet. Your successes will appear here!</p>
                        <a href="/quiz" className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/30">
                            Start Your First Quiz
                        </a>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {history.map((item, index) => (
                            <div
                                key={index}
                                className="group p-6 border border-slate-100 dark:border-zinc-800 rounded-3xl flex justify-between items-center bg-white dark:bg-zinc-900 hover:shadow-md transition shadow-sm"
                            >
                                <div className="flex gap-4 items-center">
                                    <div className="w-12 h-12 bg-slate-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition">
                                        <Calendar className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg leading-tight">
                                            {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </p>
                                        <p className="text-sm text-slate-500">
                                            {new Date(item.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-black text-blue-600">{item.score}</span>
                                    <span className="text-slate-400 font-medium font-mono">/ {item.total}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
