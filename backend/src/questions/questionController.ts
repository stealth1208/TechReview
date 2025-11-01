import { Request, Response } from 'express';
import { QuestionService } from './questionService.js';

const questionService = new QuestionService();

export class QuestionController {

  async getQuestionsByCategory(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;

      if (limit > 100) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Limit cannot exceed 100'
        });
        return;
      }

      const questions = await questionService.getQuestionsByCategory(categoryId, limit);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching questions by category:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch questions'
      });
    }
  }

  async getRandomQuestionsForAssessment(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      const count = parseInt(req.query.count as string) || 20;

      if (count > 50) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Question count cannot exceed 50'
        });
        return;
      }

      const questions = await questionService.getRandomQuestionsForAssessment(categoryId, count);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching random questions:', error);

      if (error instanceof Error && error.message.includes('Not enough questions')) {
        res.status(400).json({
          error: 'Insufficient questions',
          message: error.message
        });
        return;
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch questions for assessment'
      });
    }
  }

  async getQuestionById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const includeAnswer = req.query.includeAnswer === 'true';

      const question = includeAnswer
        ? await questionService.getQuestionWithAnswer(id)
        : await questionService.getQuestionById(id);

      if (!question) {
        res.status(404).json({
          error: 'Not found',
          message: 'Question not found'
        });
        return;
      }

      // If not including answer, remove sensitive fields
      if (!includeAnswer) {
        const { correctAnswerIndex, explanation, ...safeQuestion } = question;
        res.json(safeQuestion);
      } else {
        res.json(question);
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch question'
      });
    }
  }

  async createQuestion(req: Request, res: Response): Promise<void> {
    try {
      const questionData = req.body;

      // Basic validation
      if (!questionData.categoryId || !questionData.questionText || !questionData.options || !questionData.explanation) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Required fields: categoryId, questionText, options, explanation'
        });
        return;
      }

      if (!Array.isArray(questionData.options) || questionData.options.length !== 4) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Options must be an array of exactly 4 strings'
        });
        return;
      }

      if (typeof questionData.correctAnswerIndex !== 'number' ||
        questionData.correctAnswerIndex < 0 ||
        questionData.correctAnswerIndex > 3) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Correct answer index must be a number between 0 and 3'
        });
        return;
      }

      if (!questionData.difficulty || !['MIDDLE', 'SENIOR'].includes(questionData.difficulty)) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Difficulty must be either MIDDLE or SENIOR'
        });
        return;
      }

      const question = await questionService.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating question:', error);

      if (error instanceof Error && error.message.includes('Foreign key constraint')) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Invalid category ID'
        });
        return;
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create question'
      });
    }
  }

  async updateQuestion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Validate options if provided
      if (updateData.options) {
        if (!Array.isArray(updateData.options) || updateData.options.length !== 4) {
          res.status(400).json({
            error: 'Validation error',
            message: 'Options must be an array of exactly 4 strings'
          });
          return;
        }
      }

      // Validate correctAnswerIndex if provided
      if (updateData.correctAnswerIndex !== undefined) {
        if (typeof updateData.correctAnswerIndex !== 'number' ||
          updateData.correctAnswerIndex < 0 ||
          updateData.correctAnswerIndex > 3) {
          res.status(400).json({
            error: 'Validation error',
            message: 'Correct answer index must be a number between 0 and 3'
          });
          return;
        }
      }

      // Validate difficulty if provided
      if (updateData.difficulty && !['MIDDLE', 'SENIOR'].includes(updateData.difficulty)) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Difficulty must be either MIDDLE or SENIOR'
        });
        return;
      }

      const question = await questionService.updateQuestion(id, updateData);

      if (!question) {
        res.status(404).json({
          error: 'Not found',
          message: 'Question not found'
        });
        return;
      }

      res.json(question);
    } catch (error) {
      console.error('Error updating question:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update question'
      });
    }
  }

  async deleteQuestion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await questionService.deleteQuestion(id);

      if (!deleted) {
        res.status(404).json({
          error: 'Not found',
          message: 'Question not found'
        });
        return;
      }

      res.status(200).json({
        message: 'Question deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting question:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to delete question'
      });
    }
  }

  async getQuestions(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        categoryId: req.query.categoryId as string,
        difficulty: req.query.difficulty as 'MIDDLE' | 'SENIOR',
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        createdBy: req.query.createdBy as 'AI_GENERATED' | 'MANUAL',
        limit: parseInt(req.query.limit as string) || 50,
        offset: parseInt(req.query.offset as string) || 0
      };

      if (filters.limit > 100) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Limit cannot exceed 100'
        });
        return;
      }

      const result = await questionService.getQuestions(filters);

      res.json({
        questions: result.questions,
        total: result.total,
        limit: filters.limit,
        offset: filters.offset,
        hasMore: (filters.offset + filters.limit) < result.total
      });
    } catch (error) {
      console.error('Error fetching questions:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch questions'
      });
    }
  }

  async createBulkQuestions(req: Request, res: Response): Promise<void> {
    try {
      const { questions } = req.body;

      if (!Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Questions must be a non-empty array'
        });
        return;
      }

      if (questions.length > 100) {
        res.status(400).json({
          error: 'Validation error',
          message: 'Cannot create more than 100 questions at once'
        });
        return;
      }

      // Validate each question
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.categoryId || !q.questionText || !q.options || !q.explanation) {
          res.status(400).json({
            error: 'Validation error',
            message: `Question ${i + 1}: Missing required fields`
          });
          return;
        }

        if (!Array.isArray(q.options) || q.options.length !== 4) {
          res.status(400).json({
            error: 'Validation error',
            message: `Question ${i + 1}: Options must be an array of exactly 4 strings`
          });
          return;
        }
      }

      const createdCount = await questionService.createBulkQuestions(questions);
      res.status(201).json({
        message: `Successfully created ${createdCount} questions`,
        count: createdCount
      });
    } catch (error) {
      console.error('Error creating bulk questions:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create questions'
      });
    }
  }
}