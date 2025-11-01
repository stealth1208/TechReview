import { baseApi } from './baseApi';

interface Category {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
  difficulty: string;
  isActive: boolean;
  questionCount: number;
}

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Categories'],
    }),
  }),
});

export const { useGetCategoriesQuery } = categoriesApi;
