import React, { useState } from 'react';
import LessonPlanView from './views/LessonPlanView';
import WorksheetView from './views/WorksheetView';
import GameView from './views/GameView';
import WebsiteView from './views/WebsiteView';
import ExamPaperView from './views/ExamPaperView';
import { ContentType } from './types';
import { Icons } from './components/Icon';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ContentType>(ContentType.LESSON_PLAN);

  const renderContent = () => {
    switch (activeTab) {
      case ContentType.LESSON_PLAN:
        return <LessonPlanView />;
      case ContentType.WORKSHEET:
        return <WorksheetView />;
      case ContentType.GAME:
        return <GameView />;
      case ContentType.WEBSITE:
        return <WebsiteView />;
      case ContentType.EXAM_PAPER:
        return <ExamPaperView />;
      default:
        return <LessonPlanView />;
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-teal-700 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10v6"/><path d="M20 2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16z"/><path d="M12 15v2m0 0v2m0-2h-2m2 0h2"/></svg>
            </div>
            <div>
                <h1 className="text-2xl font-bold tracking-tight">EduGenerator Pro</h1>
                <p className="text-teal-100 text-xs opacity-90">AI-Powered Teacher Assistant</p>
            </div>
          </div>
          <div className="text-xs bg-teal-800 px-3 py-1 rounded-full hidden sm:block">v2.1</div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8 overflow-x-auto py-2 scrollbar-hide">
            <div className="bg-white p-1.5 rounded-xl shadow-sm border border-gray-200 inline-flex gap-1">
                <button 
                    onClick={() => setActiveTab(ContentType.LESSON_PLAN)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === ContentType.LESSON_PLAN ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Icons.Lesson /> Lesson Plan
                </button>
                <button 
                    onClick={() => setActiveTab(ContentType.WORKSHEET)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === ContentType.WORKSHEET ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Icons.Worksheet /> Worksheet
                </button>
                <button 
                    onClick={() => setActiveTab(ContentType.GAME)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === ContentType.GAME ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Icons.Game /> Game
                </button>
                <button
                    onClick={() => setActiveTab(ContentType.WEBSITE)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === ContentType.WEBSITE ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Icons.Website /> Website
                </button>
                <button
                    onClick={() => setActiveTab(ContentType.EXAM_PAPER)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === ContentType.EXAM_PAPER ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    <Icons.Exam /> Exam Paper
                </button>
            </div>
        </div>

        {/* Dynamic Content View */}
        <div className="animate-fade-in-up">
            {renderContent()}
        </div>

      </main>
    </div>
  );
};

export default App;
