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

export interface Category {
  id: string;
  name: string;
  description: string;
  slug: string;
  color: string;
  icon: string;
  questionCount: number;
  createdAt: string;
}

export interface CategoryResponse {
  success: boolean;
  data: Category[];
}

export interface CategoryStatsResponse {
  success: boolean;
  data: {
    categoryId: string;
    categoryName: string;
    totalQuestions: number;
    questionsByDifficulty: {
      beginner: number;
      intermediate: number;
      advanced: number;
    };
    totalAssessments: number;
    completedAssessments: number;
    averageScore: number;
    lastQuestionAdded: number | null;
  };
}

export const categoryService = {
  async getAllCategories(): Promise<CategoryResponse> {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<CategoryResponse>(response);
  },

  async getCategoryById(categoryId: string): Promise<{ success: boolean; data: Category }> {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{ success: boolean; data: Category }>(response);
  },

  async getCategoryBySlug(slug: string): Promise<{ success: boolean; data: Category }> {
    const response = await fetch(`${API_BASE_URL}/categories/slug/${slug}`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{ success: boolean; data: Category }>(response);
  },

  async getCategoryStats(categoryId: string): Promise<CategoryStatsResponse> {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}/stats`, {
      method: 'GET',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<CategoryStatsResponse>(response);
  },

  async createCategory(categoryData: {
    name: string;
    description?: string;
    slug: string;
    color?: string;
    icon?: string;
  }): Promise<{ success: boolean; data: Category; message: string }> {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: getAuthHeaders(getToken()),
      body: JSON.stringify(categoryData),
    });

    return handleApiResponse<{ success: boolean; data: Category; message: string }>(response);
  },

  async updateCategory(
    categoryId: string,
    updateData: Partial<{
      name: string;
      description: string;
      slug: string;
      color: string;
      icon: string;
      isActive: boolean;
    }>
  ): Promise<{ success: boolean; data: Category; message: string }> {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
      method: 'PUT',
      headers: getAuthHeaders(getToken()),
      body: JSON.stringify(updateData),
    });

    return handleApiResponse<{ success: boolean; data: Category; message: string }>(response);
  },

  async deleteCategory(categoryId: string): Promise<{
    success: boolean;
    data: {
      id: string;
      deleted: boolean;
      deactivated: boolean;
      message: string;
    };
    message: string;
  }> {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(getToken()),
    });

    return handleApiResponse<{
      success: boolean;
      data: {
        id: string;
        deleted: boolean;
        deactivated: boolean;
        message: string;
      };
      message: string;
    }>(response);
  },
};