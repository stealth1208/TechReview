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

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  iconUrl?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  iconUrl?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isActive?: boolean;
}

export interface CategoryWithStats extends Category {
  totalQuestions: number;
  activeQuestions: number;
  averageDifficulty: 'MIDDLE' | 'SENIOR' | 'MIXED';
}