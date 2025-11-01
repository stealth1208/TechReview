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
    getGuestQuestions: builder.query<Question[], string>({
      query: (categoryId) => `/guest/questions?categoryId=${categoryId}`,
      providesTags: ['Questions'],
    }),
  }),
});

export const { useGetGuestQuestionsQuery } = questionsApi;
