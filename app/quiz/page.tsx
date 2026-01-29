'use client';

import { useEffect, useState } from 'react';
import { Trophy, ArrowRight, RotateCcw, Loader2, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Quiz {
    id: number;
    question: string;
    options: string[];
    answer: string;
}

export default function QuizPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(true);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    useEffect(() => {
        fetch('/api/quiz')
            .then((res) => res.json())
            .then((data) => {
                setQuizzes(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching quiz:', err);
                setLoading(false);
            });
    }, []);

    const handleSelect = (option: string) => {
        if (isAnswered) return;
        setSelectedOption(option);
    };

    const handleConfirm = () => {
        if (!selectedOption || isAnswered) return;

        setIsAnswered(true);
        if (selectedOption === quizzes[currentIndex].answer) {
            setScore(score + 1);
        }
    };

    const handleNext = () => {
        if (currentIndex + 1 < quizzes.length) {
            setCurrentIndex(currentIndex + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
            saveProgress(score, quizzes.length);
        }
    };

    const saveProgress = (finalScore: number, total: number) => {
        const history = JSON.parse(localStorage.getItem('quiz_history') || '[]');
        history.push({
            date: new Date().toISOString(),
            score: finalScore,
            total: total,
        });
        localStorage.setItem('quiz_history', JSON.stringify(history));
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-slate-500">Preparing your quiz...</span>
        </div>
    );

    if (showResult) {
        const percentage = Math.round((score / quizzes.length) * 100);
        return (
            <div className="max-w-xl mx-auto text-center space-y-8 p-12 border border-slate-100 dark:border-zinc-800 rounded-[3rem] bg-white dark:bg-zinc-900 shadow-2xl">
                <div className="w-24 h-24 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto text-blue-600">
                    <Trophy className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-4xl font-bold">Quiz Finished!</h2>
                    <p className="text-slate-500 text-lg">You did a great job today.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-slate-50 dark:bg-zinc-800 rounded-3xl">
                        <p className="text-sm text-slate-500 mb-1">Score</p>
                        <p className="text-3xl font-bold text-blue-600">{score} / {quizzes.length}</p>
                    </div>
                    <div className="p-6 bg-slate-50 dark:bg-zinc-800 rounded-3xl">
                        <p className="text-sm text-slate-500 mb-1">Accuracy</p>
                        <p className="text-3xl font-bold text-blue-600">{percentage}%</p>
                    </div>
                </div>

                <button
                    onClick={() => window.location.reload()}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition"
                >
                    <RotateCcw className="w-5 h-5" />
                    Retake Quiz
                </button>
            </div>
        );
    }

    const currentQuiz = quizzes[currentIndex];

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <HelpCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">English Quiz</h2>
                        <p className="text-sm text-slate-500">Question {currentIndex + 1} of {quizzes.length}</p>
                    </div>
                </div>
                <div className="text-lg font-bold text-blue-600">
                    Score: {score}
                </div>
            </div>

            <div className="relative h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                    className="absolute top-0 left-0 h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${((currentIndex + 1) / quizzes.length) * 100}%` }}
                />
            </div>

            <div className="p-10 border border-slate-100 dark:border-zinc-800 rounded-[2.5rem] bg-white dark:bg-zinc-900 shadow-xl space-y-8">
                <h3 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-zinc-100 leading-tight">
                    {currentQuiz.question}
                </h3>

                <div className="grid gap-4">
                    {currentQuiz.options.map((option) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = isAnswered && option === currentQuiz.answer;
                        const isWrong = isAnswered && isSelected && option !== currentQuiz.answer;

                        return (
                            <button
                                key={option}
                                onClick={() => handleSelect(option)}
                                disabled={isAnswered}
                                className={cn(
                                    "w-full text-left p-6 border-2 rounded-2xl transition-all duration-200 flex items-center justify-between group",
                                    !isAnswered && "hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/20",
                                    isSelected && !isAnswered && "border-blue-600 bg-blue-50/50 dark:bg-blue-900/30",
                                    isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20",
                                    isWrong && "border-red-500 bg-red-50 dark:bg-red-900/20",
                                    !isSelected && !isCorrect && isAnswered && "opacity-50 grayscale-[0.5]"
                                )}
                            >
                                <span className="text-lg font-medium">{option}</span>
                                {isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                                {isWrong && <XCircle className="w-6 h-6 text-red-500" />}
                            </button>
                        );
                    })}
                </div>

                <div className="pt-4">
                    {!isAnswered ? (
                        <button
                            onClick={handleConfirm}
                            disabled={!selectedOption}
                            className="w-full py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-bold disabled:opacity-30 transition hover:scale-[1.02]"
                        >
                            Confirm Answer
                        </button>
                    ) : (
                        <button
                            onClick={handleNext}
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold transition flex items-center justify-center gap-2 hover:bg-blue-700 hover:scale-[1.02]"
                        >
                            {currentIndex + 1 === quizzes.length ? 'View Results' : 'Next Question'}
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
