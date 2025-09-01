
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import jsPDF from 'jspdf';
import { InterviewQuestion, TechnicalSolution, AppView, SavedSession, QuestionCategory } from './types';
import { generateInterviewQuestions, generateTechnicalSolution } from './services/geminiService';
import Header from './components/Header';
import Footer from './components/Footer';
import JobInputForm from './components/JobInputForm';
import QuestionCard from './components/QuestionCard';
import LoadingSpinner from './components/LoadingSpinner';
import ProblemSolverForm from './components/ProblemSolverForm';
import CodeBlock from './components/CodeBlock';
import ConfirmationModal from './components/ConfirmationModal';
import { BriefcaseIcon, LightbulbIcon, BookmarkIcon, TrashIcon, DownloadIcon, WandIcon } from './components/Icons';

type Theme = 'light' | 'dark';

const App: React.FC = () => {
    // Core App State
    const [theme, setTheme] = useState<Theme>('dark');
    const [activeView, setActiveView] = useState<AppView>(AppView.InterviewPrep);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Interview Prep State
    const [jobRole, setJobRole] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

    // Problem Solver State
    const [solution, setSolution] = useState<TechnicalSolution | null>(null);
    const [problemLanguage, setProblemLanguage] = useState('JavaScript');

    // Saved Sessions State
    const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
    const [sessionToDelete, setSessionToDelete] = useState<number | null>(null);

    // Theme effect
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as Theme | null;
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
        setTheme(initialTheme);
    }, []);
    
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    // Load saved sessions from local storage on mount
    useEffect(() => {
        try {
            const storedSessions = localStorage.getItem('interviewSessions');
            if (storedSessions) {
                setSavedSessions(JSON.parse(storedSessions));
            }
        } catch (e) {
            console.error("Failed to parse saved sessions from localStorage", e);
            setSavedSessions([]);
        }
    }, []);

    const handleGenerateQuestions = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setQuestions([]);
        try {
            const results = await generateInterviewQuestions(jobRole, jobDescription);
            setQuestions(results);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateSolution = async (problem: string, language: string) => {
        setIsLoading(true);
        setError(null);
        setSolution(null);
        setProblemLanguage(language);
        try {
            const result = await generateTechnicalSolution(problem, language);
            setSolution(result);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveSession = useCallback(() => {
        const newSession: SavedSession = {
            id: Date.now(),
            jobRole,
            createdAt: new Date().toISOString(),
            questions,
        };
        const updatedSessions = [newSession, ...savedSessions];
        setSavedSessions(updatedSessions);
        localStorage.setItem('interviewSessions', JSON.stringify(updatedSessions));
        setActiveView(AppView.SavedSessions);
    }, [jobRole, questions, savedSessions]);

    const handleViewSession = (session: SavedSession) => {
        setJobRole(session.jobRole);
        setQuestions(session.questions);
        setActiveView(AppView.InterviewPrep);
    };

    const handleDeleteSession = (id: number) => {
        setSessionToDelete(id);
    };

    const confirmDeleteSession = () => {
        if (sessionToDelete !== null) {
            const updatedSessions = savedSessions.filter(s => s.id !== sessionToDelete);
            setSavedSessions(updatedSessions);
            localStorage.setItem('interviewSessions', JSON.stringify(updatedSessions));
            setSessionToDelete(null);
        }
    };

    const handleDownloadPdf = async () => {
        setIsDownloadingPdf(true);
        const doc = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4',
        });

        const margin = 15;
        const pageWidth = doc.internal.pageSize.getWidth();
        const usableWidth = pageWidth - 2 * margin;
        let y = margin;
        
        const addPageIfNeeded = (spaceNeeded: number) => {
            if (y + spaceNeeded > doc.internal.pageSize.getHeight() - margin) {
                doc.addPage();
                y = margin;
            }
        };

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text(`Interview Prep: ${jobRole}`, pageWidth / 2, y, { align: 'center' });
        y += 15;
        
        questions.forEach((item, index) => {
            addPageIfNeeded(20); // Initial space for question
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            const questionText = doc.splitTextToSize(`${index + 1}. ${item.question}`, usableWidth);
            doc.text(questionText, margin, y);
            y += questionText.length * 5 + 5;

            addPageIfNeeded(10);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.text('Suggested Answer:', margin, y);
            y += 6;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            
            const paragraphs = item.suggestedAnswer.split('\n');

            paragraphs.forEach(paragraph => {
                if (paragraph.trim() === '') {
                    y += 4; // Add space for empty lines
                    return;
                }
                
                const parts = paragraph.split(/(\*\*.*?\*\*)/g).filter(p => p);
                let currentLine = '';
                let x = margin;

                parts.forEach(part => {
                    const isBold = part.startsWith('**') && part.endsWith('**');
                    const text = isBold ? part.slice(2, -2) : part;
                    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
                    
                    const words = text.split(' ');
                    words.forEach(word => {
                        const wordWidth = doc.getTextWidth(word + ' ');
                        if (x + wordWidth > pageWidth - margin) {
                             addPageIfNeeded(5);
                             doc.text(currentLine, margin, y);
                             y += 5;
                             currentLine = word + ' ';
                             x = margin + doc.getTextWidth(currentLine);
                        } else {
                            currentLine += word + ' ';
                            x += wordWidth;
                        }
                    });
                });
                
                addPageIfNeeded(5);
                doc.text(currentLine, margin, y);
                y += 5;
            });

            y += 8; // Space between questions
        });

        doc.save(`${jobRole.replace(/\s/g, '_')}_Interview_Prep.pdf`);
        setIsDownloadingPdf(false);
    };

    const tabItems = useMemo(() => [
        { id: AppView.InterviewPrep, label: 'Interview Prep', icon: BriefcaseIcon },
        { id: AppView.ProblemSolver, label: 'Problem Solver', icon: LightbulbIcon },
        { id: AppView.SavedSessions, label: 'Saved Sessions', icon: BookmarkIcon },
    ], []);

    const renderView = () => {
        switch (activeView) {
            case AppView.InterviewPrep:
                return (
                    <div className="space-y-8">
                        <JobInputForm 
                            jobRole={jobRole}
                            setJobRole={setJobRole}
                            jobDescription={jobDescription}
                            setJobDescription={setJobDescription}
                            onSubmit={handleGenerateQuestions}
                            isLoading={isLoading}
                        />
                         {isLoading && <LoadingSpinner message="Crafting your questions..." />}
                         {error && <p className="text-red-500 text-center">{error}</p>}
                         {questions.length > 0 && (
                            <div className="space-y-4">
                                 <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pb-4 border-b border-base-300 dark:border-dark-base-300">
                                    <h2 className="text-xl sm:text-2xl font-bold text-base-content dark:text-dark-content">Your Questions for {jobRole}</h2>
                                    <div className="flex gap-2">
                                        <button onClick={handleSaveSession} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-base-300 dark:border-dark-base-300 hover:bg-base-200 dark:hover:bg-dark-base-300 transition-colors">
                                            <BookmarkIcon className="w-4 h-4" /> Save Session
                                        </button>
                                        <button onClick={handleDownloadPdf} disabled={isDownloadingPdf} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-base-300 dark:border-dark-base-300 hover:bg-base-200 dark:hover:bg-dark-base-300 transition-colors disabled:opacity-50">
                                           <DownloadIcon className="w-4 h-4" /> {isDownloadingPdf ? 'Downloading...' : 'Download PDF'}
                                        </button>
                                    </div>
                                </div>
                                {questions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                         )}
                    </div>
                );
            case AppView.ProblemSolver:
                return (
                    <div className="space-y-8">
                        <ProblemSolverForm onSubmit={handleGenerateSolution} isLoading={isLoading} />
                         {isLoading && <LoadingSpinner message="Analyzing your problem..." />}
                         {error && <p className="text-red-500 text-center">{error}</p>}
                         {solution && (
                            <div className="space-y-6 bg-base-100 dark:bg-dark-base-100 p-6 rounded-lg shadow-md">
                                <div>
                                    <h3 className="text-lg font-semibold text-base-content dark:text-dark-content mb-2">Explanation</h3>
                                    <p className="text-base-content/90 dark:text-dark-content/80 whitespace-pre-line">{solution.explanation}</p>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-base-content dark:text-dark-content mb-2">Code Solution</h3>
                                    <CodeBlock code={solution.code} language={problemLanguage} />
                                </div>
                            </div>
                         )}
                    </div>
                );
            case AppView.SavedSessions:
                return (
                    <div className="bg-base-100 dark:bg-dark-base-100 p-4 sm:p-6 rounded-lg shadow-md">
                        <h2 className="text-xl sm:text-2xl font-bold text-base-content dark:text-dark-content mb-6">Saved Sessions</h2>
                        {savedSessions.length > 0 ? (
                            <ul className="space-y-4">
                                {savedSessions.map(session => (
                                    <li key={session.id} className="p-4 border border-base-300 dark:border-dark-base-300 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div>
                                            <p className="font-semibold text-base-content dark:text-dark-content">{session.jobRole}</p>
                                            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                <span>
                                                    Saved on {new Date(session.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                                <span>
                                                    {session.questions.length} Questions
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button onClick={() => handleViewSession(session)} className="px-3 py-1.5 text-sm font-medium rounded-md border border-base-300 dark:border-dark-base-300 hover:bg-base-200 dark:hover:bg-dark-base-300 transition-colors">View</button>
                                            <button 
                                                onClick={() => handleDeleteSession(session.id)} 
                                                className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-colors"
                                                aria-label={`Delete session for ${session.jobRole}`}
                                            >
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                             <div className="text-center py-10">
                                <BookmarkIcon className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-lg font-medium text-base-content dark:text-dark-content">No saved sessions</h3>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Your saved interview preps will appear here.</p>
                            </div>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-base-200 dark:bg-dark-base-200 text-base-content dark:text-dark-content font-sans">
            <Header theme={theme} setTheme={setTheme} />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <div className="border-b border-base-300 dark:border-dark-base-300">
                           <nav className="-mb-px flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Tabs">
                                {tabItems.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveView(tab.id)}
                                        className={`whitespace-nowrap flex items-center gap-2 py-4 px-1 sm:px-2 border-b-2 font-medium text-sm transition-colors ${
                                            activeView === tab.id
                                            ? 'border-primary dark:border-dark-primary text-primary dark:text-dark-primary'
                                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-base-content dark:hover:text-dark-content hover:border-gray-300 dark:hover:border-gray-500'
                                        }`}
                                    >
                                        <tab.icon className="w-5 h-5"/>
                                        {tab.label}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>
                    {renderView()}
                </div>
            </main>
            <Footer />
            <ConfirmationModal
                isOpen={sessionToDelete !== null}
                onClose={() => setSessionToDelete(null)}
                onConfirm={confirmDeleteSession}
                title="Delete Session"
                message="Are you sure you want to delete this session? This action cannot be undone."
            />
        </div>
    );
};

export default App;
