
import React, { useState } from 'react';
import { GenerationConfig } from '../types';
import { SUBJECTS, GRADES, LANGUAGES, INTERACTIVE_ELEMENT_TYPES } from '../constants';
import { Icons } from '../components/Icon';
import { generateWebsiteContent } from '../services/geminiService';
import { exportToHTML } from '../utils/exportUtils';
import FileUpload from '../components/FileUpload';

const WebsiteView: React.FC = () => {
    const [config, setConfig] = useState<GenerationConfig>({
        subject: SUBJECTS[0],
        grade: GRADES[3],
        topic: '',
        duration: 0,
        language: 'English',
        targetLanguages: ['English'],
        standards: [],
        additionalPrompt: '',
        interactiveElementType: INTERACTIVE_ELEMENT_TYPES[0]
    });
    const [files, setFiles] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [htmlCode, setHtmlCode] = useState<string>("");
    const [followUpPrompt, setFollowUpPrompt] = useState("");
    const [isEditMode, setIsEditMode] = useState(false);

    const handleLanguageToggle = (lang: string) => {
        const currentLangs = config.targetLanguages || [];
        if (currentLangs.includes(lang)) {
            setConfig({ ...config, targetLanguages: currentLangs.filter(l => l !== lang) });
        } else {
            setConfig({ ...config, targetLanguages: [...currentLangs, lang] });
        }
    };

    const handleGenerate = async (isRefinement = false) => {
        if (!config.topic) return alert("Please enter a topic");
        setIsGenerating(true);
        try {
            const promptToUse = isRefinement ? followUpPrompt : undefined;
            const previous = isRefinement ? htmlCode : undefined; // We send previous code if refining to help context, though large files might hit token limits. The service handles this safely.

            const jsonStr = await generateWebsiteContent(config, files.map(f => f.name), promptToUse, previous);
            try {
                // Schema guarantees clean JSON with 'html' property
                const parsed = JSON.parse(jsonStr);
                if (parsed.html) {
                    setHtmlCode(parsed.html);
                    if (isRefinement) setFollowUpPrompt("");
                } else {
                    throw new Error("Missing HTML content");
                }
            } catch (e) {
                console.error("JSON Parse Error", e);
                if (!isRefinement) {
                    // Mock Website fallback
                    setHtmlCode(`
                    <!DOCTYPE html>
                    <html lang="en">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <script src="https://cdn.tailwindcss.com"></script>
                        <title>${config.topic} Interactive Lesson</title>
                    </head>
                    <body class="bg-teal-50 font-sans text-slate-800">
                        <div class="max-w-3xl mx-auto bg-white min-h-screen shadow-xl overflow-hidden flex flex-col">
                            <!-- Header -->
                            <header class="bg-teal-600 text-white p-6 text-center">
                                <h1 class="text-3xl font-bold">${config.topic}</h1>
                                <p class="mt-2 opacity-90 text-teal-100">Interactive Learning • ${config.grade}</p>
                            </header>

                            <!-- Main Content -->
                            <main class="p-8 flex-grow">
                                <div class="mb-8 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                                    <h2 class="text-xl font-bold text-blue-800 mb-2">Welcome, Explorers! 🚀</h2>
                                    <p class="text-blue-700">Ready to learn about ${config.topic}? Complete the interactive quiz below to test your knowledge.</p>
                                </div>

                                <!-- Interactive Element -->
                                <div class="bg-white border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-teal-400 transition-colors group">
                                    <div class="text-6xl mb-4">🧠</div>
                                    <h3 class="text-2xl font-bold text-gray-800 mb-2">Quick Quiz</h3>
                                    <p class="text-gray-500 mb-6">Question 1: What is the key concept of this topic?</p>
                                    
                                    <div class="grid grid-cols-1 gap-3 max-w-md mx-auto">
                                        <button onclick="alert('Correct! Great job! 🎉')" class="bg-white border-2 border-teal-500 text-teal-600 py-3 rounded-lg font-bold hover:bg-teal-500 hover:text-white transition-all shadow-sm">
                                            Answer A: The correct one
                                        </button>
                                        <button onclick="alert('Try again! Hint: Think about...')" class="bg-white border-2 border-gray-200 text-gray-500 py-3 rounded-lg font-bold hover:border-red-300 hover:text-red-500 transition-all shadow-sm">
                                            Answer B: The distractor
                                        </button>
                                    </div>
                                </div>
                            </main>

                            <!-- Footer -->
                            <footer class="bg-slate-800 text-slate-400 p-4 text-center text-sm">
                                <p>Generated by EduGenerator Pro</p>
                            </footer>
                        </div>
                    </body>
                    </html>
                 `);
                }
            }
        } catch (e) {
            if (!isRefinement) setHtmlCode(`<h1 style="text-align:center; padding: 20px;">Website Generation Failed. Please try again.</h1>`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 h-fit">
                <h2 className="text-xl font-bold text-teal-800 mb-6 flex items-center gap-2">
                    <Icons.Website /> Create Interactive Website
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="e.g. Solar System, Ancient Egypt"
                            value={config.topic}
                            onChange={e => setConfig({ ...config, topic: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Interactive Element</label>
                        <select
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            value={config.interactiveElementType}
                            onChange={e => setConfig({ ...config, interactiveElementType: e.target.value })}
                        >
                            {INTERACTIVE_ELEMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <select
                                className="w-full border border-gray-300 rounded-md p-2"
                                value={config.subject}
                                onChange={e => setConfig({ ...config, subject: e.target.value })}
                            >
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                            <select
                                className="w-full border border-gray-300 rounded-md p-2"
                                value={config.grade}
                                onChange={e => setConfig({ ...config, grade: e.target.value })}
                            >
                                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Target Languages (Multi-select)</label>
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
                        <p className="text-xs text-gray-500 mt-1">Selected languages will be supported in the website.</p>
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
                            placeholder="E.g., include a dark mode toggle, use large fonts for accessibility..."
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
                                Building Website...
                            </>
                        ) : (
                            <>✨ Generate Website</>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 h-[600px] flex flex-col">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Website Preview</h2>
                    {htmlCode ? (
                        <div className="flex-1 flex flex-col min-h-0">
                            <div className="flex justify-end gap-2 mb-2">
                                <button
                                    onClick={() => setIsEditMode(!isEditMode)}
                                    className={`text-xs px-3 py-1 rounded border flex items-center gap-1 ${isEditMode ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100' : 'bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-100'}`}
                                >
                                    {isEditMode ? '✓ Save & Preview' : '✏️ Edit Code'}
                                </button>
                                <button onClick={() => exportToHTML(`${config.topic} Website`, htmlCode)} className="text-xs bg-gray-50 text-gray-600 px-3 py-1 rounded border border-gray-200 hover:bg-gray-100 flex items-center gap-1">
                                    <Icons.Download /> Download HTML File
                                </button>
                            </div>
                            {isEditMode ? (
                                <textarea
                                    value={htmlCode}
                                    onChange={(e) => setHtmlCode(e.target.value)}
                                    className="flex-1 w-full border-2 border-teal-200 rounded-lg p-4 font-mono text-sm bg-gray-900 text-green-400 resize-none focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Edit the HTML code..."
                                    spellCheck={false}
                                />
                            ) : (
                                <div className="flex-1 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50 relative">
                                    <iframe
                                        title="Website Preview"
                                        srcDoc={htmlCode}
                                        className="absolute inset-0 w-full h-full border-none"
                                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                            <Icons.Website />
                            <p className="mt-4">Website preview will appear here</p>
                        </div>
                    )}
                </div>

                {/* Follow-up Section */}
                {htmlCode && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100">
                        <h3 className="text-lg font-bold text-teal-800 mb-4">Refine Result</h3>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                className="flex-1 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="E.g., Change the color scheme to blue, add a glossary section..."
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

export default WebsiteView;
