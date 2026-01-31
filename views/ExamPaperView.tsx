import React, { useState } from 'react';
import { GenerationConfig, ExamPaperData } from '../types';
import { SUBJECTS, GRADES, LANGUAGES, CURRICULUMS, EXAM_FORMATS, EXAM_QUESTION_TYPES, EXAM_DIFFICULTY, MOCK_EXAM_PAPER } from '../constants';
import FileUpload from '../components/FileUpload';
import { Icons } from '../components/Icon';
import { generateExamPaperContent } from '../services/geminiService';
import { exportToPDF, exportToWord, exportToHTML } from '../utils/exportUtils';

const ExamPaperView: React.FC = () => {
  const [config, setConfig] = useState<GenerationConfig>({
    subject: SUBJECTS[0],
    grade: GRADES[3],
    topic: '',
    duration: 60,
    language: 'English',
    targetLanguages: ['English'],
    standards: [],
    curriculum: CURRICULUMS[0],
    examFormat: EXAM_FORMATS[1],
    examQuestionTypes: [EXAM_QUESTION_TYPES[0], EXAM_QUESTION_TYPES[1], EXAM_QUESTION_TYPES[2]],
    examDifficulty: 'Medium',
    totalMarks: 100,
    additionalPrompt: ''
  });

  const [files, setFiles] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<ExamPaperData | null>(null);
  const [followUpPrompt, setFollowUpPrompt] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);

  const updateField = (field: string, value: any) => {
    if (!result) return;
    setResult({ ...result, [field]: value });
  };

  const updateQuestion = (sectionIdx: number, questionIdx: number, field: string, value: any) => {
    if (!result) return;
    const updated = { ...result };
    updated.sections = [...updated.sections];
    updated.sections[sectionIdx] = { ...updated.sections[sectionIdx] };
    updated.sections[sectionIdx].questions = [...updated.sections[sectionIdx].questions];
    updated.sections[sectionIdx].questions[questionIdx] = {
      ...updated.sections[sectionIdx].questions[questionIdx],
      [field]: value
    };
    setResult(updated);
  };

  const updateQuestionOption = (sectionIdx: number, questionIdx: number, optIdx: number, value: string) => {
    if (!result) return;
    const updated = { ...result };
    updated.sections = [...updated.sections];
    updated.sections[sectionIdx] = { ...updated.sections[sectionIdx] };
    updated.sections[sectionIdx].questions = [...updated.sections[sectionIdx].questions];
    const q = { ...updated.sections[sectionIdx].questions[questionIdx] };
    if (q.options) {
      q.options = [...q.options];
      q.options[optIdx] = value;
    }
    updated.sections[sectionIdx].questions[questionIdx] = q;
    setResult(updated);
  };

  const handleLanguageToggle = (lang: string) => {
    const currentLangs = config.targetLanguages || [];
    if (currentLangs.includes(lang)) {
      setConfig({ ...config, targetLanguages: currentLangs.filter(l => l !== lang) });
    } else {
      setConfig({ ...config, targetLanguages: [...currentLangs, lang] });
    }
  };

  const handleQuestionTypeToggle = (type: string) => {
    const currentTypes = config.examQuestionTypes || [];
    if (currentTypes.includes(type)) {
      setConfig({ ...config, examQuestionTypes: currentTypes.filter(t => t !== type) });
    } else {
      setConfig({ ...config, examQuestionTypes: [...currentTypes, type] });
    }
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

      const jsonStr = await generateExamPaperContent(config, files.map(f => f.name), promptToUse, previous);
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.sections && parsed.sections.length > 0) {
          setResult(parsed);
          if (isRefinement) setFollowUpPrompt("");
        } else {
          throw new Error("Invalid exam format");
        }
      } catch (e) {
        console.error("Parse error", e);
        if (!isRefinement) {
          setResult({
            ...MOCK_EXAM_PAPER,
            title: `Examination: ${config.topic}`
          });
        }
      }
    } catch (e) {
      console.error("Gen error", e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100 h-fit">
        <h2 className="text-xl font-bold text-teal-800 mb-6 flex items-center gap-2">
          <Icons.Exam /> Configure Exam Paper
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
              placeholder="e.g. Photosynthesis, World War II, Algebra"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-md p-2"
                value={config.totalMarks}
                onChange={e => setConfig({ ...config, totalMarks: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Exam Format</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                value={config.examFormat}
                onChange={e => setConfig({ ...config, examFormat: e.target.value })}
              >
                {EXAM_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
              <select
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                value={config.examDifficulty}
                onChange={e => setConfig({ ...config, examDifficulty: e.target.value as any })}
              >
                {EXAM_DIFFICULTY.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Question Types (Multi-select)</label>
            <div className="flex flex-wrap gap-2">
              {EXAM_QUESTION_TYPES.map(type => (
                <button
                  key={type}
                  onClick={() => handleQuestionTypeToggle(type)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${config.examQuestionTypes?.includes(type)
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  {type}
                </button>
              ))}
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
              placeholder="E.g., Include a case study question, make section C more challenging..."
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
                Generating Exam...
              </>
            ) : (
              <>✨ Generate Exam Paper</>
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
                <button onClick={() => exportToPDF('exam-preview', result.title)} className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded border border-red-200 hover:bg-red-100 flex items-center gap-1">
                  <Icons.Download /> PDF
                </button>
                <button onClick={() => exportToWord(result.title, document.getElementById('exam-preview')?.innerText || "", 'exam-preview')} className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 flex items-center gap-1">
                  <Icons.Download /> Word
                </button>
                <button onClick={() => exportToHTML(result.title, document.getElementById('exam-preview')?.innerHTML || "")} className="text-xs bg-gray-50 text-gray-600 px-3 py-1 rounded border border-gray-200 hover:bg-gray-100 flex items-center gap-1">
                  <Icons.Download /> HTML
                </button>
              </div>

              <div id="exam-preview" className="prose max-w-none p-8 rounded-lg shadow-sm bg-white">
                {isEditMode ? (
                  <input
                    type="text"
                    value={result.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    className="text-3xl font-bold text-teal-700 mb-4 border-b pb-2 text-center w-full border border-teal-300 rounded p-2 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                ) : (
                  <h1 className="text-3xl font-bold text-teal-700 mb-4 border-b pb-2 text-center">{result.title}</h1>
                )}

                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-6 bg-gray-50 p-4 rounded">
                  <div><strong>Subject:</strong> {config.subject}</div>
                  <div><strong>Grade:</strong> {config.grade}</div>
                  <div><strong>Duration:</strong> {result.timeAllowed}</div>
                  <div><strong>Total Marks:</strong> {result.totalMarks}</div>
                  <div className="col-span-2"><strong>Difficulty:</strong> {config.examDifficulty}</div>
                </div>

                <div className="mb-6 bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                  <h3 className="font-bold text-blue-800 mb-2">General Instructions</h3>
                  <p className="text-sm text-blue-700">{result.generalInstructions}</p>
                  {result.instructions && result.instructions.length > 0 && (
                    <ul className="list-disc pl-5 mt-2 text-sm text-blue-700">
                      {result.instructions.map((inst, i) => <li key={i}>{inst}</li>)}
                    </ul>
                  )}
                </div>

                {result.materials && result.materials.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-bold text-gray-800 mb-2">Materials Required</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.materials.map((mat, i) => (
                        <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-700">{mat}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-8">
                  {result.sections.map((section, sectionIdx) => (
                    <div key={section.id} className="border-2 border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4 border-b border-gray-300 pb-2">
                        <h3 className="text-xl font-bold text-gray-900">{section.title}</h3>
                        <div className="text-sm font-semibold text-teal-600">
                          {section.marks} marks | {section.duration}
                        </div>
                      </div>

                      <div className="space-y-6">
                        {section.questions.map((q, qIdx) => (
                          <div key={q.id} className="mb-6">
                            <div className="flex items-start gap-3">
                              <span className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-800 rounded-full flex items-center justify-center font-bold text-sm">
                                {q.number}
                              </span>
                              <div className="flex-1">
                                {isEditMode ? (
                                  <input
                                    type="text"
                                    value={q.question}
                                    onChange={(e) => updateQuestion(sectionIdx, qIdx, 'question', e.target.value)}
                                    className="font-medium text-gray-800 mb-2 leading-relaxed w-full border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none"
                                  />
                                ) : (
                                  <p className="font-medium text-gray-800 mb-2 leading-relaxed">{q.question}</p>
                                )}
                                <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded">[{q.marks} marks]</span>

                                {/* Render SVG illustration if present */}
                                {(q as any).illustration && (
                                  <div
                                    className="mt-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200 flex justify-center"
                                    dangerouslySetInnerHTML={{ __html: (q as any).illustration }}
                                  />
                                )}
                              </div>
                            </div>

                            {q.type === 'multiple_choice' && q.options && (
                              <div className="pl-11 mt-3 space-y-2">
                                {q.options.map((opt, idx) => (
                                  <div key={idx} className="flex items-start gap-3">
                                    <div className="w-5 h-5 border-2 border-gray-400 rounded-full flex-shrink-0 mt-0.5"></div>
                                    {isEditMode ? (
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => updateQuestionOption(sectionIdx, qIdx, idx, e.target.value)}
                                        className="flex-1 border border-teal-300 rounded p-1 focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                                      />
                                    ) : (
                                      <span className="text-gray-700 text-sm">{opt}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {q.type === 'true_false' && (
                              <div className="pl-11 mt-3 flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <div className="w-5 h-5 border-2 border-gray-400 rounded"></div>
                                  <span className="text-sm">True</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <div className="w-5 h-5 border-2 border-gray-400 rounded"></div>
                                  <span className="text-sm">False</span>
                                </label>
                              </div>
                            )}

                            {q.type === 'short_answer' && (
                              <div className="pl-11 mt-4 space-y-3">
                                <div className="border-b border-gray-300 h-8 w-full"></div>
                                <div className="border-b border-gray-300 h-8 w-full"></div>
                              </div>
                            )}

                            {q.type === 'fill_blank' && (
                              <div className="pl-11 mt-2">
                                <div className="inline-block border-b-2 border-gray-400 w-48 h-8 mx-2"></div>
                              </div>
                            )}

                            {q.type === 'essay' && (
                              <div className="pl-11 mt-4">
                                <div className="border border-gray-300 rounded-lg p-4 min-h-[200px] bg-gray-50">
                                  <p className="text-xs text-gray-500 mb-2">Write your answer below:</p>
                                  {q.subQuestions && q.subQuestions.length > 0 && (
                                    <div className="space-y-2 mt-4">
                                      {q.subQuestions.map((subQ, subIdx) => (
                                        <div key={subIdx} className="text-sm text-gray-700">
                                          <span className="font-semibold">({subQ.letter})</span> {subQ.question} <span className="text-xs text-teal-600 ml-2">[{subQ.marks} marks]</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  <div className="mt-4 space-y-2">
                                    <div className="border-b border-gray-300 h-6 w-full"></div>
                                    <div className="border-b border-gray-300 h-6 w-full"></div>
                                    <div className="border-b border-gray-300 h-6 w-full"></div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {q.answer && (
                              <div className="pl-11 mt-3">
                                <details className="text-sm">
                                  <summary className="cursor-pointer text-gray-500 hover:text-teal-600">Show Answer</summary>
                                  <p className="mt-2 p-2 bg-green-50 text-green-800 rounded border border-green-200">{q.answer}</p>
                                </details>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
              <Icons.Exam />
              <p className="mt-4">Configure settings and generate to see preview</p>
            </div>
          )}
        </div>

        {result && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-100">
            <h3 className="text-lg font-bold text-teal-800 mb-4">Refine Result</h3>
            <div className="flex gap-3">
              <input
                type="text"
                className="flex-1 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="E.g., Add more multiple choice questions to Section A..."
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

export default ExamPaperView;
