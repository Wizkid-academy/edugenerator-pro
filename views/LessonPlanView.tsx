
import React, { useState } from 'react';
import { GenerationConfig, LessonPlanData } from '../types';
import { SUBJECTS, GRADES, LANGUAGES, CURRICULUMS, LESSON_PLAN_FORMATS, MOCK_LESSON_PLAN } from '../constants';
import FileUpload from '../components/FileUpload';
import { Icons } from '../components/Icon';
import { generateLessonContent } from '../services/geminiService';
import { exportToHTML, exportToPDF, exportToWord } from '../utils/exportUtils';

const LessonPlanView: React.FC = () => {
    const [config, setConfig] = useState<GenerationConfig>({
        subject: SUBJECTS[0],
        grade: GRADES[3],
        topic: '',
        duration: 50,
        language: 'English',
        standards: [],
        curriculum: CURRICULUMS[0],
        lessonPlanFormat: LESSON_PLAN_FORMATS[0]
    });
    const [files, setFiles] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<LessonPlanData | null>(null);
    const [followUpPrompt, setFollowUpPrompt] = useState("");
    const [isEditMode, setIsEditMode] = useState(false);

    const updateField = (field: string, value: any) => {
        if (!result) return;
        setResult({ ...result, [field]: value });
    };

    const updateObjective = (index: number, value: string) => {
        if (!result) return;
        const updated = [...result.objectives];
        updated[index] = value;
        setResult({ ...result, objectives: updated });
    };

    const updateMaterial = (index: number, value: string) => {
        if (!result) return;
        const updated = [...result.materials];
        updated[index] = value;
        setResult({ ...result, materials: updated });
    };

    const updateSection = (index: number, field: string, value: string) => {
        if (!result) return;
        const updated = [...result.sections];
        updated[index] = { ...updated[index], [field]: value };
        setResult({ ...result, sections: updated });
    };

    const handleGenerate = async (isRefinement = false) => {
        if (!config.topic) {
            alert("Please enter a topic");
            return;
        }
        setIsGenerating(true);
        try {
            const promptToUse = isRefinement ? followUpPrompt : undefined;
            const previous = isRefinement ? result : undefined;

            const jsonStr = await generateLessonContent(config, files.map(f => f.name), promptToUse, previous);
            try {
                const parsed = JSON.parse(jsonStr);
                if (!parsed.sections) throw new Error("Invalid format");
                setResult(parsed);
                if (isRefinement) setFollowUpPrompt("");
            } catch (e) {
                console.error("Parse error", e);
                if (!isRefinement) {
                    setResult({
                        ...MOCK_LESSON_PLAN,
                        title: `Lesson: ${config.topic}`,
                    });
                } else {
                    alert("Failed to parse the refined result. Please try again with a different instruction.");
                }
            }
        } catch (e: any) {
            console.error("Gen error", e);
            if (e.message === "NO_API_KEY") {
                alert("API Key not configured. Please add your API key to the .env.local file.");
            } else {
                alert(`Generation failed: ${e.message || 'Unknown error'}. Please try again.`);
            }
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 h-fit">
                <h2 className="text-xl font-bold text-teal-800 mb-6 flex items-center gap-2">
                    <Icons.Lesson /> Configure Lesson Plan
                </h2>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <select
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                                value={config.subject}
                                onChange={e => setConfig({ ...config, subject: e.target.value })}
                            >
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                            <select
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                                value={config.grade}
                                onChange={e => setConfig({ ...config, grade: e.target.value })}
                            >
                                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Curriculum</label>
                        <select
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            value={config.curriculum}
                            onChange={e => setConfig({ ...config, curriculum: e.target.value })}
                        >
                            {CURRICULUMS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Plan Format</label>
                        <select
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            value={config.lessonPlanFormat}
                            onChange={e => setConfig({ ...config, lessonPlanFormat: e.target.value })}
                        >
                            {LESSON_PLAN_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="e.g. Photosynthesis, Fractions, Shakespeare"
                            value={config.topic}
                            onChange={e => setConfig({ ...config, topic: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (mins)</label>
                            <input
                                type="number"
                                className="w-full border border-gray-300 rounded-md p-2"
                                value={config.duration}
                                onChange={e => setConfig({ ...config, duration: parseInt(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                            <select
                                className="w-full border border-gray-300 rounded-md p-2"
                                value={config.language}
                                onChange={e => setConfig({ ...config, language: e.target.value })}
                            >
                                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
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
                            placeholder="Any specific requirements..."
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
                            <>✨ Generate Lesson Plan</>
                        )}
                    </button>
                </div>
            </div>

            {/* Preview Area */}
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
                                <button onClick={() => exportToPDF('lesson-preview', result.title)} className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded border border-red-200 hover:bg-red-100 flex items-center gap-1">
                                    <Icons.Download /> PDF
                                </button>
                                <button onClick={() => exportToWord(result.title, document.getElementById('lesson-preview')?.innerText || "", 'lesson-preview')} className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 flex items-center gap-1">
                                    <Icons.Download /> Word
                                </button>
                                <button onClick={() => exportToHTML(result.title, document.getElementById('lesson-preview')?.innerHTML || "")} className="text-xs bg-gray-50 text-gray-600 px-3 py-1 rounded border border-gray-200 hover:bg-gray-100 flex items-center gap-1">
                                    <Icons.Download /> HTML
                                </button>
                            </div>

                            <div id="lesson-preview" className="prose max-w-none p-8 rounded-lg shadow-sm bg-white">
                                {isEditMode ? (
                                    <input
                                        type="text"
                                        value={result.title}
                                        onChange={(e) => updateField('title', e.target.value)}
                                        className="text-3xl font-bold text-teal-700 mb-4 border-b pb-2 w-full border border-teal-300 rounded p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                                    />
                                ) : (
                                    <h1 className="text-3xl font-bold text-teal-700 mb-4 border-b pb-2">{result.title}</h1>
                                )}

                                <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-6">
                                    <div><strong>Subject:</strong> {config.subject}</div>
                                    <div><strong>Grade:</strong> {config.grade}</div>
                                    <div><strong>Duration:</strong> {config.duration} min</div>
                                    <div><strong>Format:</strong> {config.lessonPlanFormat}</div>
                                    <div className="col-span-2"><strong>Curriculum:</strong> {config.curriculum}</div>
                                </div>

                                <div className="mb-6">
                                    <h3 className="font-bold text-teal-800 mb-2 text-xl border-b border-gray-200 pb-1">Learning Objectives</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-gray-800">
                                        {result.objectives.map((obj, i) => (
                                            <li key={i}>
                                                {isEditMode ? (
                                                    <input
                                                        type="text"
                                                        value={obj}
                                                        onChange={(e) => updateObjective(i, e.target.value)}
                                                        className="w-full border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none"
                                                    />
                                                ) : obj}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mb-6">
                                    <h4 className="font-bold text-teal-800 mb-2 text-lg border-b border-gray-200 pb-1">Materials</h4>
                                    <ul className="list-disc pl-5 text-sm text-gray-700">
                                        {result.materials.map((m, i) => (
                                            <li key={i}>
                                                {isEditMode ? (
                                                    <input
                                                        type="text"
                                                        value={m}
                                                        onChange={(e) => updateMaterial(i, e.target.value)}
                                                        className="w-full border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none"
                                                    />
                                                ) : m}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mb-6">
                                    <h4 className="font-bold text-teal-800 mb-2 text-lg border-b border-gray-200 pb-1">Standards Alignment</h4>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full w-full table-auto text-sm border border-gray-300">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="border p-2 text-left font-semibold text-gray-800 w-1/4">Standard Code</th>
                                                    <th className="border p-2 text-left font-semibold text-gray-800 w-3/4">Description</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.standardsTable?.map((s, i) => (
                                                    <tr key={i}>
                                                        <td className="border p-2 font-mono text-teal-700 align-top font-bold">{s.code}</td>
                                                        <td className="border p-2 text-gray-700 align-top">{s.description}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h4 className="font-bold text-teal-800 mb-2 text-lg border-b border-gray-200 pb-1">Differentiation</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-red-50 border border-red-100 p-3 rounded-lg">
                                            <h5 className="font-bold text-red-800 text-sm mb-1">🔴 Advanced</h5>
                                            <p className="text-xs text-gray-700">{result.differentiation?.advanced_red}</p>
                                        </div>
                                        <div className="bg-green-50 border border-green-100 p-3 rounded-lg">
                                            <h5 className="font-bold text-green-800 text-sm mb-1">🟢 Standard</h5>
                                            <p className="text-xs text-gray-700">{result.differentiation?.normal_green}</p>
                                        </div>
                                        <div className="bg-purple-50 border border-purple-100 p-3 rounded-lg">
                                            <h5 className="font-bold text-purple-800 text-sm mb-1">🟣 Support</h5>
                                            <p className="text-xs text-gray-700">{result.differentiation?.support_purple}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h3 className="font-bold text-teal-800 mb-4 text-xl border-b border-gray-200 pb-1">Procedure</h3>
                                    {result.sections.map((section, i) => (
                                        <div key={i} className="mb-4">
                                            <div className="flex justify-between items-baseline mb-1 gap-2">
                                                {isEditMode ? (
                                                    <>
                                                        <input
                                                            type="text"
                                                            value={section.title}
                                                            onChange={(e) => updateSection(i, 'title', e.target.value)}
                                                            className="font-bold text-lg text-gray-900 flex-1 border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={section.duration}
                                                            onChange={(e) => updateSection(i, 'duration', e.target.value)}
                                                            className="text-xs w-20 border border-teal-300 rounded px-2 py-0.5 focus:ring-2 focus:ring-teal-500 outline-none"
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <h4 className="font-bold text-lg text-gray-900">{section.title}</h4>
                                                        <span className="text-xs font-bold text-gray-500 border border-gray-300 px-2 py-0.5 rounded">{section.duration}</span>
                                                    </>
                                                )}
                                            </div>
                                            {isEditMode ? (
                                                <textarea
                                                    value={section.content}
                                                    onChange={(e) => updateSection(i, 'content', e.target.value)}
                                                    className="w-full border border-teal-300 rounded p-2 focus:ring-2 focus:ring-teal-500 outline-none text-sm resize-none h-24"
                                                />
                                            ) : (
                                                <p className="text-gray-800 leading-relaxed text-sm">{section.content}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                            <Icons.Lesson />
                            <p className="mt-4">Configure settings and generate to see preview</p>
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
                                placeholder="E.g., Add more hands-on activities for the Explore section..."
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

export default LessonPlanView;
