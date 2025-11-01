// Assessment status enumeration
export type AssessmentStatus = 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';

// Assessment difficulty levels
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

// Core Assessment interface
export interface Assessment {
  id: number;
  userId: number;
  categoryId: number;
  startedAt: Date;
  completedAt?: Date;
  expiresAt: Date;
  status: AssessmentStatus;
  score: number;
  questionIds: number[];
  currentQuestionIndex: number;
  metadata?: Record<string, any>;
}

// Assessment Answer interface
export interface AssessmentAnswer {
  id: number;
  assessmentId: number;
  questionId: number;
  selectedAnswer: number;
  isCorrect: boolean;
  answeredAt: Date;
}

// Assessment Question interface (for frontend display)
export interface AssessmentQuestion {
  id: number;
  question: string;
  options: string[];
  difficulty: DifficultyLevel;
  tags: string[];
  questionNumber: number;
  isAnswered: boolean;
  selectedAnswer?: number;
  answeredAt?: Date;
}

// Assessment Creation Request
export interface StartAssessmentRequest {
  categoryId: number;
}

// Assessment Creation Response
export interface StartAssessmentResponse {
  assessmentId: number;
  category: {
    id: number;
    name: string;
    description?: string;
  };
  startedAt: Date;
  expiresAt: Date;
  timeLimit: number; // minutes
  totalQuestions: number;
  currentQuestion: number;
}

// Submit Answer Request
export interface SubmitAnswerRequest {
  questionId: number;
  selectedAnswer: number; // 0, 1, 2, or 3
}

// Submit Answer Response
export interface SubmitAnswerResponse {
  answerId: number;
  isCorrect: boolean;
  previousAnswer?: number;
}

// Assessment Questions Response
export interface AssessmentQuestionsResponse {
  assessment: {
    id: number;
    categoryName: string;
    startedAt: Date;
    expiresAt: Date;
    currentQuestionIndex: number;
    status: AssessmentStatus;
  };
  questions: AssessmentQuestion[];
  progress: {
    answered: number;
    total: number;
    timeRemaining: number; // seconds
  };
}

// Assessment Completion Response
export interface AssessmentCompletionResponse {
  assessmentId: number;
  categoryName: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  startedAt: Date;
  completedAt: Date;
  timeSpent: number; // minutes
}

// Detailed Assessment Results
export interface AssessmentResults {
  assessment: {
    id: number;
    categoryName: string;
    score: number;
    startedAt: Date;
    completedAt: Date;
    timeSpent: number; // minutes
  };
  statistics: {
    totalQuestions: number;
    correctAnswers: number;
    incorrectAnswers: number;
    unansweredQuestions: number;
    scorePercentage: number;
  };
  questions: AssessmentQuestionResult[];
}

// Individual Question Result (with answers and explanations)
export interface AssessmentQuestionResult {
  questionNumber: number;
  question: string;
  options: string[];
  correctAnswer: number;
  correctAnswerText: string;
  selectedAnswer?: number;
  selectedAnswerText?: string;
  isCorrect: boolean;
  explanation: string;
  difficulty: DifficultyLevel;
  tags: string[];
}

// Assessment History Item
export interface AssessmentHistoryItem {
  id: number;
  categoryId: number;
  categoryName: string;
  status: AssessmentStatus;
  score: number;
  startedAt: Date;
  completedAt?: Date;
  expiresAt: Date;
}

// Assessment History Response
export interface AssessmentHistoryResponse {
  assessments: AssessmentHistoryItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// Assessment Timer Configuration
export interface AssessmentTimerConfig {
  totalTimeMinutes: number;
  warningThresholds: number[]; // minutes remaining to show warnings
  autoSubmit: boolean;
}

// Assessment Progress Tracking
export interface AssessmentProgress {
  assessmentId: number;
  currentQuestionIndex: number;
  totalQuestions: number;
  answeredQuestions: number;
  timeRemaining: number; // seconds
  timeElapsed: number; // seconds
  questionsRemaining: number;
}

// Assessment Settings/Preferences
export interface AssessmentSettings {
  showTimer: boolean;
  showProgress: boolean;
  allowReviewAnswers: boolean;
  confirmBeforeSubmit: boolean;
  keyboardNavigation: boolean;
}

// API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Assessment Error Types
export type AssessmentError =
  | 'ASSESSMENT_NOT_FOUND'
  | 'ASSESSMENT_EXPIRED'
  | 'ASSESSMENT_COMPLETED'
  | 'INVALID_QUESTION'
  | 'INVALID_ANSWER'
  | 'INSUFFICIENT_QUESTIONS'
  | 'CATEGORY_NOT_FOUND'
  | 'UNAUTHORIZED';

// Assessment Constants
export const ASSESSMENT_CONSTANTS = {
  TIME_LIMIT_MINUTES: 20,
  QUESTIONS_PER_ASSESSMENT: 20,
  WARNING_THRESHOLDS: [5, 2, 1], // minutes
  MIN_QUESTIONS_REQUIRED: 20,
  MAX_ASSESSMENTS_PER_DAY: 10,
  ANSWER_OPTIONS_COUNT: 4
} as const;