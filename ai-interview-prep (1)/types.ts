export enum QuestionCategory {
  HR = 'HR',
  Technical = 'Technical',
  Behavioral = 'Behavioral',
}

export interface InterviewQuestion {
  question: string;
  category: QuestionCategory;
  suggestedAnswer: string;
}

export interface TechnicalSolution {
  explanation: string;
  code: string;
}

export interface SavedSession {
  id: number;
  jobRole: string;
  createdAt: string;
  questions: InterviewQuestion[];
}

export enum AppView {
  InterviewPrep = 'InterviewPrep',
  ProblemSolver = 'ProblemSolver',
  SavedSessions = 'SavedSessions',
}