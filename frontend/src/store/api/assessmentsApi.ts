import { baseApi } from './baseApi';

interface Assessment {
  id: string;
  userId: string;
  categoryId: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  startedAt: string;
  completedAt?: string;
  timeLimit: number;
  timeElapsed: number;
  score?: number;
  totalQuestions: number;
  createdAt: string;
  category?: {
    id: string;
    name: string;
    description: string;
    difficulty: string;
  };
}

interface AssessmentAnswer {
  questionId: string;
  selectedAnswerIndex: number;
  isCorrect: boolean;
  timeSpent: number;
}

interface CreateAssessmentRequest {
  categoryId: string;
  timeLimit?: number;
  totalQuestions?: number;
}

interface SubmitAssessmentRequest {
  answers: AssessmentAnswer[];
  timeElapsed: number;
}

interface AssessmentStats {
  totalAssessments: number;
  averageScore: number;
  categoriesCompleted: number;
  bestCategory?: {
    categoryId: string;
    categoryName: string;
    averageScore: number;
  };
}

interface AssessmentTrend {
  date: string;
  score: number;
  assessmentId: string;
}

interface AssessmentDetail extends Assessment {
  answers: Array<{
    id: string;
    questionId: string;
    selectedAnswerIndex: number;
    isCorrect: boolean;
    timeSpent: number;
    question: {
      id: string;
      questionText: string;
      options: string[];
      correctAnswerIndex: number;
      explanation: string;
      sourceUrl?: string;
      difficulty: string;
    };
  }>;
}

export const assessmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // User Story 2: Create and submit assessments
    createAssessment: builder.mutation<{ success: boolean; data: Assessment }, CreateAssessmentRequest>({
      query: (body) => ({
        url: '/assessments',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Assessments'],
    }),

    submitAssessment: builder.mutation<{ success: boolean; data: Assessment }, { id: string; body: SubmitAssessmentRequest }>({
      query: ({ id, body }) => ({
        url: `/assessments/${id}/submit`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Assessments'],
    }),

    getUserAssessments: builder.query<{ success: boolean; data: Assessment[] }, { categoryId?: string; status?: string; limit?: number; offset?: number }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.categoryId) searchParams.append('categoryId', params.categoryId);
        if (params.status) searchParams.append('status', params.status);
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.offset) searchParams.append('offset', params.offset.toString());
        return `/assessments?${searchParams.toString()}`;
      },
      providesTags: ['Assessments'],
    }),

    // User Story 3: Assessment history and stats
    getAssessmentStats: builder.query<{ success: boolean; data: AssessmentStats }, void>({
      query: () => '/assessments/stats',
      providesTags: ['Assessments'],
    }),

    getAssessmentTrends: builder.query<{ success: boolean; data: AssessmentTrend[] }, { categoryId?: string }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.categoryId) searchParams.append('categoryId', params.categoryId);
        return `/assessments/trends?${searchParams.toString()}`;
      },
      providesTags: ['Assessments'],
    }),

    getAssessmentDetails: builder.query<{ success: boolean; data: AssessmentDetail }, string>({
      query: (id) => `/assessments/${id}/details`,
      providesTags: (_result, _error, id) => [{ type: 'Assessments', id }],
    }),
  }),
});

export const {
  useCreateAssessmentMutation,
  useSubmitAssessmentMutation,
  useGetUserAssessmentsQuery,
  useGetAssessmentStatsQuery,
  useGetAssessmentTrendsQuery,
  useGetAssessmentDetailsQuery,
} = assessmentsApi;
