
export enum ContentType {
  LESSON_PLAN = 'LESSON_PLAN',
  WORKSHEET = 'WORKSHEET',
  GAME = 'GAME',
  WEBSITE = 'WEBSITE',
  EXAM_PAPER = 'EXAM_PAPER'
}

export enum Subject {
  MATH = 'Mathematics',
  SCIENCE = 'Science',
  COMPUTING = 'Computing',
  ENGLISH = 'English',
  STEM = 'STEM'
}

export interface FileData {
  id: string;
  name: string;
  size: number;
  type: string;
  content?: string | ArrayBuffer | null;
}

export interface GenerationConfig {
  subject: string;
  grade: string;
  topic: string;
  duration: number; // minutes
  additionalPrompt?: string;
  language: string; // Primary language
  targetLanguages?: string[]; // For multi-language websites
  standards: string[];
  curriculum?: string;
  lessonPlanFormat?: string;
  interactiveElementType?: string;
  examFormat?: string;
  examQuestionTypes?: string[];
  totalMarks?: number;
  examDifficulty?: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
}

export interface LessonPlanData {
  title: string;
  objectives: string[];
  materials: string[];
  sections: {
    title: string;
    duration: string;
    content: string;
  }[];
  standardsTable: {
    code: string;
    description: string;
  }[];
  differentiation: {
    advanced_red: string;
    normal_green: string;
    support_purple: string;
  };
}

export interface WorksheetData {
  title: string;
  questions: {
    id: number;
    question: string;
    type: 'multiple_choice' | 'short_answer' | 'fill_blank';
    options?: string[];
    answer?: string;
  }[];
}

export interface ExamPaperData {
  title: string;
  instructions: string[];
  generalInstructions: string;
  sections: {
    id: number;
    title: string;
    marks: number;
    duration: string;
    questions: {
      id: number;
      number: number;
      question: string;
      type: 'multiple_choice' | 'short_answer' | 'essay' | 'true_false' | 'fill_blank' | 'matching';
      marks: number;
      options?: string[];
      answer?: string;
      subQuestions?: {
        id: number;
        letter: string;
        question: string;
        marks: number;
      }[];
    }[];
  }[];
  totalMarks: number;
  timeAllowed: string;
  materials: string[];
}