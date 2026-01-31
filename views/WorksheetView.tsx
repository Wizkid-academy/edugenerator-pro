
import React, { useState } from 'react';
import { GenerationConfig, WorksheetData } from '../types';
import { SUBJECTS, GRADES, LANGUAGES } from '../constants';
import { Icons } from '../components/Icon';
import { generateWorksheetContent } from '../services/geminiService';
import { exportToPDF, exportToHTML, exportToWord } from '../utils/exportUtils';
import FileUpload from '../components/FileUpload';

const WorksheetView: React.FC = () => {
    const [config, setConfig] = useState<GenerationConfig>({
        subject: SUBJECTS[0],
        grade: GRADES[3],
        topic: '',
        duration: 0,
        language: 'English',
        targetLanguages: ['English'],
        standards: [],
        additionalPrompt: ''
    });
    const [files, setFiles] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<WorksheetData | null>(null);
    const [followUpPrompt, setFollowUpPrompt] = useState("");
    const [isEditMode, setIsEditMode] = useState(false);

    const updateQuestion = (index: number, field: string, value: any) => {
        if (!result) return;
        const updated = { ...result };
        updated.questions = [...updated.questions];
        updated.questions[index] = { ...updated.questions[index], [field]: value };
        setResult(updated);
    };

    const updateQuestionOption = (qIndex: number, optIndex: number, value: string) => {
        if (!result) return;
        const updated = { ...result };
        updated.questions = [...updated.questions];
        const q = { ...updated.questions[qIndex] };
        if (q.options) {
            q.options = [...q.options];
            q.options[optIndex] = value;
        }
        updated.questions[qIndex] = q;
        setResult(updated);
    };

    const updateTitle = (value: string) => {
        if (!result) return;
        setResult({ ...result, title: value });
    };

    const handleLanguageToggle = (lang: string) => {
        const currentLangs = config.targetLanguages || [];
        if (currentLangs.includes(lang)) {
            setConfig({ ...config, targetLanguages: currentLangs.filter(l => l !== lang) });
        } else {
            setConfig({ ...config, targetLanguages: [...currentLangs, lang] });
        }
    };

    // Helper to safely render content that might be returned as an object (multi-lang) instead of a string
    const renderSafeValue = (value: any): React.ReactNode => {
        if (value === null || value === undefined) return '';
        if (typeof value === 'string') return value;
        if (typeof value === 'number') return value;
        if (Array.isArray(value)) return value.map(renderSafeValue).join(' / ');
        if (typeof value === 'object') {
            return Object.values(value).join(' / ');
        }
        return String(value);
    };

    const handleGenerate = async (isRefinement = false) => {
        if (!config.topic) return alert("Please enter a topic");
        setIsGenerating(true);
        try {
            const promptToUse = isRefinement ? followUpPrompt : undefined;
            const previous = isRefinement ? result : undefined;

            const jsonStr = await generateWorksheetContent(config, files.map(f => f.name), promptToUse, previous);
            try {
                const parsed = JSON.parse(jsonStr);
                if (parsed && parsed.questions && Array.isArray(parsed.questions)) {
                    setResult(parsed);
                    if (isRefinement) setFollowUpPrompt("");
                } else {
                    console.warn("Schema validation failed, questions missing.");
                    if (!isRefinement) {
                        setResult({
                            title: parsed.title || `${config.topic} Worksheet`,
                            questions: []
                        });
                    }
                }
            } catch (e) {
                console.error("JSON Parse Error", e);
                if (!isRefinement) {
                    setResult({
                        title: `${config.topic} Worksheet`,
                        questions: [
                            { id: 1, type: 'multiple_choice', question: "What is the main concept?", options: ["Option A", "Option B", "Option C"], answer: "Option A" },
                            { id: 2, type: 'short_answer', question: "Explain the process in your own words.", answer: "Answers will vary." },
                            { id: 3, type: 'fill_blank', question: "The ______ is the powerhouse of the cell.", answer: "Mitochondria" }
                        ]
                    });
                }
            }
        } catch (e) {
            console.error("Generation Error", e);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 h-fit">
                <h2 className="text-xl font-bold text-teal-800 mb-6 flex items-center gap-2">
                    <Icons.Worksheet /> Configure Worksheet
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Topic..."
                            value={config.topic}
                            onChange={e => setConfig({ ...config, topic: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                            <select className="w-full border p-2 rounded focus:ring-2 focus:ring-teal-500 outline-none" value={config.grade} onChange={e => setConfig({ ...config, grade: e.target.value })}>
                                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <select className="w-full border p-2 rounded focus:ring-2 focus:ring-teal-500 outline-none" value={config.subject} onChange={e => setConfig({ ...config, subject: e.target.value })}>
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Target Languages (Multi-select for Bilingual Support)</label>
                        <div className="flex flex-wrap gap-2">
                            {LANGUAGES.map(lang => (
                                <button
                                    key={lang}
                                    onClick={() => handleLanguageToggle(lang)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${config.targetLanguages?.includes(lang)
                                        ? 'bg-teal-600 text-white border-teal-600'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {lang}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reference Materials</label>
                        <FileUpload
                            files={files}
                            onFilesSelected={newFiles => setFiles([...files, ...newFiles])}
                            onRemoveFile={id => setFiles(files.filter(f => f.id !== id))}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Custom Instructions (Optional)</label>
                        <textarea
                            className="w-full border border-gray-300 rounded-md p-2 h-24 resize-none"
                            placeholder="E.g., focus on vocabulary, make it 10 questions, include a reading passage..."
                            value={config.additionalPrompt}
                            onChange={e => setConfig({ ...config, additionalPrompt: e.target.value })}
                        />
                    </div>

                    <button
                        onClick={() => handleGenerate(false)}
                        disabled={isGenerating}
                        className="w-full bg-gradient-to-r from-teal-600 to-teal-500 text-white py-3 rounded-lg font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-70 flex justify-center items-center gap-2"
                    >
                        {isGenerating ? (
                            <>
                                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                                Generating...
                            </>
                        ) : (
                            <>✨ Create Worksheet</>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 min-h-[600px]">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Preview</h2>
                    {result ? (
                        <div className="animate-fade-in">
                            <div className="flex justify-end gap-2 mb-4">
                                <button
                                    onClick={() => setIsEditMode(!isEditMode)}
                                    className={`text-xs px-3 py-1 rounded border flex items-center gap-1 ${isEditMode ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100' : 'bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-100'}`}
                                >
                                    {isEditMode ? '✓ Save' : '✏️ Edit'}
                                </button>
                                <button onClick={() => exportToPDF('worksheet-preview', result.title)} className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded border border-red-200 hover:bg-red-100 flex items-center gap-1">
                                    <Icons.Download /> PDF
                                </button>
                                <button onClick={() => exportToWord(result.title, document.getElementById('worksheet-preview')?.innerText || "", 'worksheet-preview')} className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 flex items-center gap-1">
                                    <Icons.Download /> Word
                                </button>
                                <button onClick={() => exportToHTML(result.title, document.getElementById('worksheet-preview')?.innerHTML || "")} className="text-xs bg-gray-50 text-gray-600 px-3 py-1 rounded border border-gray-200 hover:bg-gray-100 flex items-center gap-1">
                                    <Icons.Download /> HTML
                                </button>
                            </div>
                            <div id="worksheet-preview" className="border p-8 bg-white rounded-lg shadow-sm">
                                <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
                                    {isEditMode ? (
                                        <input
                                            type="text"
                                            value={typeof result.title === 'string' ? result.title : ''}
                                            onChange={(e) => updateTitle(e.target.value)}
                                            className="text-2xl font-bold uppercase tracking-wider text-gray-900 text-center w-full border border-teal-300 rounded p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                                        />
                                    ) : (
                                        <h1 className="text-2xl font-bold uppercase tracking-wider text-gray-900">{renderSafeValue(result.title)}</h1>
                                    )}

                                    <div className="flex flex-wrap justify-between gap-4 mt-6 mb-2 text-sm text-gray-600">
                                        <div className="flex items-end gap-2">
                                            <span className="font-semibold text-gray-800">Name:</span>
                                            <div className="border-b border-gray-400 w-48"></div>
                                        </div>
                                        <div className="flex items-end gap-2">
                                            <span className="font-semibold text-gray-800">Date:</span>
                                            <div className="border-b border-gray-400 w-32"></div>
                                        </div>
                                        <div className="flex items-end gap-2">
                                            <span className="font-semibold text-gray-800">Grade:</span>
                                            <span className="font-medium">{config.grade}</span>
                                        </div>
                                    </div>

                                    {config.targetLanguages && config.targetLanguages.length > 1 && (
                                        <div className="mt-2 text-xs text-gray-500">Languages: {config.targetLanguages.join(", ")}</div>
                                    )}
                                </div>

                                <div className="space-y-6">
                                    {result.questions && result.questions.length > 0 ? (
                                        result.questions.map((q, i) => (
                                            <div key={i} className="mb-6">
                                                <div className="font-bold text-gray-800 mb-3 text-lg leading-relaxed">
                                                    {i + 1}. {isEditMode ? (
                                                        <input
                                                            type="text"
                                                            value={typeof q.question === 'string' ? q.question : ''}
                                                            onChange={(e) => updateQuestion(i, 'question', e.target.value)}
                                                            className="flex-1 w-full border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none font-normal"
                                                        />
                                                    ) : renderSafeValue(q.question)}
                                                </div>

                                                {q.type === 'multiple_choice' && q.options && (
                                                    <div className="pl-4 space-y-2">
                                                        {q.options.map((opt, idx) => (
                                                            <div key={idx} className="flex items-start gap-3">
                                                                <div className="w-5 h-5 border-2 border-gray-400 rounded-full flex-shrink-0 mt-0.5"></div>
                                                                {isEditMode ? (
                                                                    <input
                                                                        type="text"
                                                                        value={typeof opt === 'string' ? opt : ''}
                                                                        onChange={(e) => updateQuestionOption(i, idx, e.target.value)}
                                                                        className="flex-1 border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                                                                    />
                                                                ) : (
                                                                    <span className="text-gray-700 leading-relaxed">{renderSafeValue(opt)}</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {q.type === 'short_answer' && (
                                                    <div className="mt-4 space-y-4">
                                                        <div className="border-b border-gray-300 h-8 w-full"></div>
                                                        <div className="border-b border-gray-300 h-8 w-full"></div>
                                                    </div>
                                                )}

                                                {q.type === 'fill_blank' && (
                                                    <div className="mt-2 inline-block border-b-2 border-gray-400 w-48 h-8 mx-2"></div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center text-gray-500 italic">No questions generated. Please try again.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                            <Icons.Worksheet />
                            <p className="mt-4">Worksheet preview area</p>
                        </div>
                    )}
                </div>

                {/* Follow-up Section */}
                {result && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100">
                        <h3 className="text-lg font-bold text-teal-800 mb-4">Refine Result</h3>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                className="flex-1 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="E.g., Make the multiple choice questions harder..."
                                value={followUpPrompt}
                                onChange={e => setFollowUpPrompt(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && handleGenerate(true)}
                            />
                            <button
                                onClick={() => handleGenerate(true)}
                                disabled={isGenerating || !followUpPrompt.trim()}
                                className="bg-teal-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-teal-700 disabled:opacity-50 transition"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorksheetView;
