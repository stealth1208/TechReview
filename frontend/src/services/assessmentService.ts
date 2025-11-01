import { ApiError } from './api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const getAuthHeaders = (token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const handleApiResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      error: 'Unknown Error',
      message: 'An unexpected error occurred'
    }));

    throw new ApiError(
      response.status,
      errorData.message || 'Request failed',
      errorData.details
    );
  }

  return response.json();
};

const getToken = (): string => {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('No authentication token found');
  }
  return token;
};

export interface Assessment {
  id: string;
  userId: string;
  categoryId: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  startedAt: string;
  completedAt: string | null;
  timeLimit: number;
  timeElapsed: number;
  score: number | null;
  totalQuestions: number;
  correctAnswers: number | null;
  currentQuestionIndex: number;
  questionsOrder: string[];
  deviceInfo: Record<string, unknown>;
  syncStatus: 'SYNCED' | 'PENDING_SYNC' | 'CONFLICT';
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  difficulty: string;
  tags: string[];
  currentIndex: number;
  totalQuestions: number;
}

export interface AssessmentAnswer {
  id: string;
  assessmentId: string;
  questionId: string;
  userAnswerIndex: number | null;
  isCorrect: boolean | null;
  timeSpent: number;
  answeredAt: string | null;
}

export interface AssessmentResult {
  assessment: Assessment;
  answers: (AssessmentAnswer & {
    question: {
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
      explanation: string;
      difficulty: string;
    };
  })[];
  categoryName: string;
  scoreBreakdown: {
    totalQuestions: number;
    correctAnswers: number;
    incorrectAnswers: number;
    score: number;
    timeElapsed: number;
    timeLimit: number;
  };
}

export interface StartAssessmentRequest {
  categoryId: string;
  deviceInfo?: Record<string, unknown>;
}

export interface SubmitAnswerRequest {
  questionId: string;
  selectedAnswer: number;
  timeSpent: number;
}

export const assessmentService = {
  async startAssessment(categoryId: string): Promise<{
    success: boolean;
    data: Assessment;
    message: string;
  }> {
    const deviceInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };

    const response = await fetch(`${API_BASE_URL}/assessments/start`, {
      method: 'POST',
      headers: getAuthHeaders(getToken()),
      body: JSON.stringify({ categoryId, deviceInfo }),
    });

    return handleApiResponse<{
      success: boolean;
      data: Assessment;
      message: string;
    }>(response);
  },

  async getAssessmentQuestions(assessmentId: string): Promise<{
    success: boolean;
    data: {
      assessment: Assessment;
      questions: AssessmentQuestion[];
      currentQuestion: AssessmentQuestion;
    };
  }> {
    const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/questions`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{
      success: boolean;
      data: {
        assessment: Assessment;
        questions: AssessmentQuestion[];
        currentQuestion: AssessmentQuestion;
      };
    }>(response);
  },

  async submitAnswer(
    assessmentId: string,
    questionId: string,
    selectedAnswer: number,
    timeSpent: number
  ): Promise<{
    success: boolean;
    data: {
      answer: AssessmentAnswer;
      progress: {
        currentQuestionIndex: number;
        totalQuestions: number;
        timeElapsed: number;
        timeRemaining: number;
        questionsAnswered: number;
      };
    };
    message: string;
  }> {
    const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/answer`, {
      method: 'POST',
      headers: getAuthHeaders(getToken()),
      body: JSON.stringify({ questionId, selectedAnswer, timeSpent }),
    });

    return handleApiResponse<{
      success: boolean;
      data: {
        answer: AssessmentAnswer;
        progress: {
          currentQuestionIndex: number;
          totalQuestions: number;
          timeElapsed: number;
          timeRemaining: number;
          questionsAnswered: number;
        };
      };
      message: string;
    }>(response);
  },

  async submitAssessment(assessmentId: string): Promise<{
    success: boolean;
    data: {
      assessment: Assessment;
      finalScore: number;
      correctAnswers: number;
      totalQuestions: number;
    };
    message: string;
  }> {
    const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/submit`, {
      method: 'POST',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{
      success: boolean;
      data: {
        assessment: Assessment;
        finalScore: number;
        correctAnswers: number;
        totalQuestions: number;
      };
      message: string;
    }>(response);
  },

  async getAssessmentResults(assessmentId: string): Promise<{
    success: boolean;
    data: AssessmentResult;
  }> {
    const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/results`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{
      success: boolean;
      data: AssessmentResult;
    }>(response);
  },

  async getUserAssessments(options?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    status?: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  }): Promise<{
    success: boolean;
    data: {
      assessments: (Assessment & { categoryName: string })[];
      pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        hasNext: boolean;
        hasPrevious: boolean;
      };
    };
  }> {
    const searchParams = new URLSearchParams();
    if (options?.page) searchParams.append('page', options.page.toString());
    if (options?.limit) searchParams.append('limit', options.limit.toString());
    if (options?.categoryId) searchParams.append('categoryId', options.categoryId);
    if (options?.status) searchParams.append('status', options.status);

    const queryString = searchParams.toString();
    const url = `${API_BASE_URL}/assessments/history${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{
      success: boolean;
      data: {
        assessments: (Assessment & { categoryName: string })[];
        pagination: {
          currentPage: number;
          totalPages: number;
          totalItems: number;
          hasNext: boolean;
          hasPrevious: boolean;
        };
      };
    }>(response);
  },
};