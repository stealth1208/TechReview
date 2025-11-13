import { baseApi } from './baseApi';

interface Question {
  id: string;
  categoryId: string;
  questionText: string;
  options: string[];
  correctAnswerIndex?: number;
  explanation?: string;
  sourceUrl?: string;
  difficulty: string;
}

export const questionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGuestQuestions: builder.query<{ success: boolean; data: { questions: Question[]; count: number; categoryId: string } }, string>({
      query: (categoryId) => `/questions/guest?categoryId=${categoryId}&count=20`,
      providesTags: ['Questions'],
      transformResponse: (response: { success: boolean; data: { questions: Question[]; count: number; categoryId: string } }) => response,
    }),
  }),
});

export const { useGetGuestQuestionsQuery } = questionsApi;
