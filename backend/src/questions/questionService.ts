import { PrismaClient } from '@prisma/client';

// Local type definitions
interface Question {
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

interface QuestionForAssessment {
  id: string;
  questionText: string;
  options: string[];
  difficulty: 'MIDDLE' | 'SENIOR';
}

interface CreateQuestionRequest {
  categoryId: string;
  questionText: string;
  options: string[]; // Must have exactly 4 options
  correctAnswerIndex: number; // 0-3
  explanation: string;
  sourceUrl?: string;
  difficulty: 'MIDDLE' | 'SENIOR';
  createdBy?: 'AI_GENERATED' | 'MANUAL';
}

interface UpdateQuestionRequest {
  questionText?: string;
  options?: string[];
  correctAnswerIndex?: number;
  explanation?: string;
  sourceUrl?: string;
  difficulty?: 'MIDDLE' | 'SENIOR';
  isActive?: boolean;
}

interface QuestionFilters {
  categoryId?: string;
  difficulty?: 'MIDDLE' | 'SENIOR';
  isActive?: boolean;
  createdBy?: 'AI_GENERATED' | 'MANUAL';
  limit?: number;
  offset?: number;
}

const prisma = new PrismaClient();

export class QuestionService {

  async getQuestionsByCategory(categoryId: string, limit = 20): Promise<QuestionForAssessment[]> {
    const questions = await prisma.question.findMany({
      where: {
        categoryId,
        isActive: true
      },
      select: {
        id: true,
        questionText: true,
        options: true,
        difficulty: true
      },
      orderBy: {
        usageCount: 'asc' // Prefer less-used questions
      },
      take: limit
    });

    return questions.map(question => ({
      ...question,
      options: JSON.parse(question.options)
    }));
  }

  async getRandomQuestionsForAssessment(categoryId: string, count = 20): Promise<QuestionForAssessment[]> {
    // Get total count of active questions in category
    const totalQuestions = await prisma.question.count({
      where: {
        categoryId,
        isActive: true
      }
    });

    if (totalQuestions < count) {
      throw new Error(`Not enough questions in category. Found ${totalQuestions}, need ${count}`);
    }

    // Use raw SQL for true random sampling with PostgreSQL/SQLite
    const questions = await prisma.$queryRaw<Array<{
      id: string;
      questionText: string;
      options: string;
      difficulty: 'MIDDLE' | 'SENIOR';
    }>>`
      SELECT id, questionText, options, difficulty 
      FROM questions 
      WHERE categoryId = ${categoryId} AND isActive = 1 
      ORDER BY RANDOM() 
      LIMIT ${count}
    `;

    // Update usage count for selected questions
    const questionIds = questions.map(q => q.id);
    await prisma.question.updateMany({
      where: {
        id: { in: questionIds }
      },
      data: {
        usageCount: {
          increment: 1
        }
      }
    });

    return questions.map(question => ({
      ...question,
      options: JSON.parse(question.options)
    }));
  }

  async getQuestionById(id: string): Promise<Question | null> {
    const question = await prisma.question.findUnique({
      where: { id }
    });

    if (!question) return null;

    return {
      ...question,
      sourceUrl: question.sourceUrl ?? undefined,
      options: JSON.parse(question.options),
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString()
    };
  }

  async getQuestionWithAnswer(id: string): Promise<Question | null> {
    // This method includes the correct answer - only for results/admin
    const question = await prisma.question.findUnique({
      where: { id }
    });

    if (!question) return null;

    return {
      ...question,
      sourceUrl: question.sourceUrl ?? undefined,
      options: JSON.parse(question.options),
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString()
    };
  }

  async createQuestion(data: CreateQuestionRequest): Promise<Question> {
    // Validate options array
    if (!Array.isArray(data.options) || data.options.length !== 4) {
      throw new Error('Options must be an array of exactly 4 strings');
    }

    if (data.correctAnswerIndex < 0 || data.correctAnswerIndex > 3) {
      throw new Error('Correct answer index must be between 0 and 3');
    }

    const question = await prisma.question.create({
      data: {
        categoryId: data.categoryId,
        questionText: data.questionText,
        options: JSON.stringify(data.options),
        correctAnswerIndex: data.correctAnswerIndex,
        explanation: data.explanation,
        sourceUrl: data.sourceUrl,
        difficulty: data.difficulty,
        createdBy: data.createdBy || 'MANUAL'
      }
    });

    // Update category question count
    await this.updateCategoryQuestionCount(data.categoryId);

    return {
      ...question,
      sourceUrl: question.sourceUrl ?? undefined,
      options: JSON.parse(question.options),
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString()
    };
  }

  async updateQuestion(id: string, data: UpdateQuestionRequest): Promise<Question | null> {
    try {
      // Validate options if provided
      if (data.options) {
        if (!Array.isArray(data.options) || data.options.length !== 4) {
          throw new Error('Options must be an array of exactly 4 strings');
        }
      }

      if (data.correctAnswerIndex !== undefined) {
        if (data.correctAnswerIndex < 0 || data.correctAnswerIndex > 3) {
          throw new Error('Correct answer index must be between 0 and 3');
        }
      }

      const updateData: any = { ...data };
      if (data.options) {
        updateData.options = JSON.stringify(data.options);
      }

      const question = await prisma.question.update({
        where: { id },
        data: updateData
      });

      return {
        ...question,
        sourceUrl: question.sourceUrl ?? undefined,
        options: JSON.parse(question.options),
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString()
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('Record to update not found')) {
        return null;
      }
      throw error;
    }
  }

  async deleteQuestion(id: string): Promise<boolean> {
    try {
      const question = await prisma.question.findUnique({
        where: { id },
        select: { categoryId: true }
      });

      if (!question) return false;

      // Soft delete by setting isActive to false
      await prisma.question.update({
        where: { id },
        data: { isActive: false }
      });

      // Update category question count
      await this.updateCategoryQuestionCount(question.categoryId);

      return true;
    } catch (error) {
      return false;
    }
  }

  async getQuestions(filters: QuestionFilters = {}): Promise<{ questions: Question[], total: number }> {
    const where: any = {};

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.difficulty) {
      where.difficulty = filters.difficulty;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.createdBy) {
      where.createdBy = filters.createdBy;
    }

    const total = await prisma.question.count({ where });

    const questions = await prisma.question.findMany({
      where,
      orderBy: [
        { usageCount: 'asc' },
        { createdAt: 'desc' }
      ],
      skip: filters.offset || 0,
      take: filters.limit || 50
    });

    return {
      questions: questions.map(question => ({
        ...question,
        sourceUrl: question.sourceUrl ?? undefined,
        options: JSON.parse(question.options),
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString()
      })),
      total
    };
  }

  async createBulkQuestions(questions: CreateQuestionRequest[]): Promise<number> {
    const createdQuestions = await prisma.$transaction(
      questions.map(questionData => {
        return prisma.question.create({
          data: {
            categoryId: questionData.categoryId,
            questionText: questionData.questionText,
            options: JSON.stringify(questionData.options),
            correctAnswerIndex: questionData.correctAnswerIndex,
            explanation: questionData.explanation,
            sourceUrl: questionData.sourceUrl,
            difficulty: questionData.difficulty,
            createdBy: questionData.createdBy || 'AI_GENERATED'
          }
        });
      })
    );

    // Update category question counts
    const categoryIds = [...new Set(questions.map(q => q.categoryId))];
    for (const categoryId of categoryIds) {
      await this.updateCategoryQuestionCount(categoryId);
    }

    return createdQuestions.length;
  }

  private async updateCategoryQuestionCount(categoryId: string): Promise<void> {
    const count = await prisma.question.count({
      where: {
        categoryId,
        isActive: true
      }
    });

    await prisma.category.update({
      where: { id: categoryId },
      data: { questionCount: count }
    });
  }
}