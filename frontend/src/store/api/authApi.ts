import { baseApi } from './baseApi';

interface User {
  id: string;
  email: string;
  oauthProvider: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  createdAt: string;
  lastLoginAt: string;
}

interface GuestAssessment {
  categoryId: string;
  answers: Array<{
    questionId: string;
    selectedAnswerIndex: number;
    isCorrect: boolean;
    timeSpent: number;
  }>;
  score: number;
  totalQuestions: number;
  completedAt: string;
  timeElapsed: number;
}

interface InProgressAnswer {
  questionId: string;
  selectedAnswerIndex: number;
}

interface InProgressQuestion {
  id: string;
  questionText: string;
  options: string[];
  difficulty: string;
}

interface GuestData {
  sessionId: string;
  assessments: GuestAssessment[];
  inProgress?: {
    categoryId: string;
    questions: InProgressQuestion[];
    answers: InProgressAnswer[];
    startedAt: string;
    timeRemaining: number;
  };
  createdAt: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUser: builder.query<{ success: boolean; data: User }, void>({
      query: () => '/auth/session',
      providesTags: ['User'],
    }),

    logout: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['User', 'Assessments'],
    }),

    migrateGuestData: builder.mutation<{ success: boolean; data: { migratedCount: number } }, GuestData>({
      query: (guestData) => ({
        url: '/users/migrate-guest-data',
        method: 'POST',
        body: guestData,
      }),
      invalidatesTags: ['Assessments'],
    }),
  }),
});

export const {
  useGetCurrentUserQuery,
  useLogoutMutation,
  useMigrateGuestDataMutation,
} = authApi;
