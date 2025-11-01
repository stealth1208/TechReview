export interface Category {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isActive: boolean;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  categoryId: string;
  questionText: string;
  options: string[]; // Array of 4 answer choices
  correctAnswerIndex: number; // 0-3
  explanation: string;
  sourceUrl?: string;
  difficulty: 'MIDDLE' | 'SENIOR';
  isActive: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: 'AI_GENERATED' | 'MANUAL';
}

export interface QuestionForAssessment {
  id: string;
  questionText: string;
  options: string[];
  difficulty: 'MIDDLE' | 'SENIOR';
}

export interface QuestionWithAnswer extends Question {
  userAnswerIndex?: number;
  isCorrect?: boolean;
  timeSpent?: number;
}

export interface CreateQuestionRequest {
  categoryId: string;
  questionText: string;
  options: string[]; // Must have exactly 4 options
  correctAnswerIndex: number; // 0-3
  explanation: string;
  sourceUrl?: string;
  difficulty: 'MIDDLE' | 'SENIOR';
  createdBy?: 'AI_GENERATED' | 'MANUAL';
}

export interface UpdateQuestionRequest {
  questionText?: string;
  options?: string[];
  correctAnswerIndex?: number;
  explanation?: string;
  sourceUrl?: string;
  difficulty?: 'MIDDLE' | 'SENIOR';
  isActive?: boolean;
}

export interface QuestionFilters {
  categoryId?: string;
  difficulty?: 'MIDDLE' | 'SENIOR';
  isActive?: boolean;
  createdBy?: 'AI_GENERATED' | 'MANUAL';
  limit?: number;
  offset?: number;
}