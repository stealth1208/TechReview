const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Get questions by category ID with pagination
 */
async function getQuestionsByCategory(categoryId, limit = 20, offset = 0, difficulty = null) {
  try {
    const whereClause = {
      categoryId: categoryId,
      isActive: true
    };

    if (difficulty) {
      whereClause.difficulty = difficulty;
    }

    const questions = await prisma.question.findMany({
      where: whereClause,
      select: {
        id: true,
        question: true,
        options: true,
        difficulty: true,
        tags: true,
        createdAt: true,
        // Don't include correctAnswer or explanation for security
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.question.count({
      where: whereClause
    });

    return {
      questions,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    };
  } catch (error) {
    console.error('Error fetching questions by category:', error);
    throw new Error('Failed to fetch questions');
  }
}

/**
 * Get a specific question by ID (with correct answer for assessment purposes)
 */
async function getQuestionById(questionId, includeAnswer = false) {
  try {
    const selectFields = {
      id: true,
      question: true,
      options: true,
      difficulty: true,
      tags: true,
      explanation: true,
      categoryId: true,
      category: {
        select: {
          name: true
        }
      },
      createdAt: true
    };

    if (includeAnswer) {
      selectFields.correctAnswer = true;
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: selectFields
    });

    if (!question) {
      throw new Error('Question not found');
    }

    return question;
  } catch (error) {
    console.error('Error fetching question by ID:', error);
    throw error;
  }
}

/**
 * Create a new question
 */
async function createQuestion(questionData) {
  try {
    const {
      categoryId,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      tags,
      source
    } = questionData;

    // Validate required fields
    if (!categoryId || !question || !options || correctAnswer === undefined || !explanation) {
      throw new Error('Missing required fields: categoryId, question, options, correctAnswer, explanation');
    }

    // Validate options array
    if (!Array.isArray(options) || options.length !== 4) {
      throw new Error('Options must be an array of exactly 4 choices');
    }

    // Validate correct answer index
    if (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer > 3) {
      throw new Error('Correct answer must be a number between 0 and 3');
    }

    // Validate category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      throw new Error('Category not found');
    }

    const newQuestion = await prisma.question.create({
      data: {
        categoryId,
        question: question.trim(),
        options: options.map(opt => opt.trim()),
        correctAnswer,
        explanation: explanation.trim(),
        difficulty: difficulty || 'intermediate',
        tags: tags || [],
        source: source || 'manual',
        isActive: true
      },
      include: {
        category: {
          select: { name: true }
        }
      }
    });

    return {
      id: newQuestion.id,
      categoryId: newQuestion.categoryId,
      categoryName: newQuestion.category.name,
      question: newQuestion.question,
      options: newQuestion.options,
      correctAnswer: newQuestion.correctAnswer,
      explanation: newQuestion.explanation,
      difficulty: newQuestion.difficulty,
      tags: newQuestion.tags,
      source: newQuestion.source,
      isActive: newQuestion.isActive,
      createdAt: newQuestion.createdAt
    };
  } catch (error) {
    console.error('Error creating question:', error);
    throw error;
  }
}

/**
 * Update an existing question
 */
async function updateQuestion(questionId, updateData) {
  try {
    // Check if question exists
    const existingQuestion = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!existingQuestion) {
      throw new Error('Question not found');
    }

    const {
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      tags,
      isActive
    } = updateData;

    // Validate options if provided
    if (options && (!Array.isArray(options) || options.length !== 4)) {
      throw new Error('Options must be an array of exactly 4 choices');
    }

    // Validate correct answer if provided
    if (correctAnswer !== undefined && (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer > 3)) {
      throw new Error('Correct answer must be a number between 0 and 3');
    }

    const updateFields = {};
    if (question) updateFields.question = question.trim();
    if (options) updateFields.options = options.map(opt => opt.trim());
    if (correctAnswer !== undefined) updateFields.correctAnswer = correctAnswer;
    if (explanation) updateFields.explanation = explanation.trim();
    if (difficulty) updateFields.difficulty = difficulty;
    if (tags) updateFields.tags = tags;
    if (isActive !== undefined) updateFields.isActive = isActive;

    const updatedQuestion = await prisma.question.update({
      where: { id: questionId },
      data: updateFields,
      include: {
        category: {
          select: { name: true }
        }
      }
    });

    return {
      id: updatedQuestion.id,
      categoryId: updatedQuestion.categoryId,
      categoryName: updatedQuestion.category.name,
      question: updatedQuestion.question,
      options: updatedQuestion.options,
      correctAnswer: updatedQuestion.correctAnswer,
      explanation: updatedQuestion.explanation,
      difficulty: updatedQuestion.difficulty,
      tags: updatedQuestion.tags,
      source: updatedQuestion.source,
      isActive: updatedQuestion.isActive,
      createdAt: updatedQuestion.createdAt,
      updatedAt: updatedQuestion.updatedAt
    };
  } catch (error) {
    console.error('Error updating question:', error);
    throw error;
  }
}

/**
 * Delete a question (soft delete)
 */
async function deleteQuestion(questionId) {
  try {
    const existingQuestion = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!existingQuestion) {
      throw new Error('Question not found');
    }

    // Check if question is used in any assessments
    const assessmentsUsingQuestion = await prisma.assessment.findFirst({
      where: {
        questionIds: {
          has: questionId
        }
      }
    });

    if (assessmentsUsingQuestion) {
      // Soft delete - just deactivate
      const updatedQuestion = await prisma.question.update({
        where: { id: questionId },
        data: { isActive: false }
      });

      return {
        id: updatedQuestion.id,
        deleted: false,
        deactivated: true,
        message: 'Question deactivated due to existing assessments'
      };
    } else {
      // Hard delete if not used in assessments
      await prisma.question.delete({
        where: { id: questionId }
      });

      return {
        id: questionId,
        deleted: true,
        deactivated: false,
        message: 'Question permanently deleted'
      };
    }
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
}

/**
 * Get random questions for assessment (internal use)
 */
async function getRandomQuestionsForAssessment(categoryId, count = 20) {
  try {
    const questions = await prisma.question.findMany({
      where: {
        categoryId: categoryId,
        isActive: true
      },
      select: {
        id: true,
        questionText: true,
        options: true,
        correctAnswerIndex: true,
        explanation: true,
        difficulty: true,
        sourceUrl: true
      }
    });

    if (questions.length === 0) {
      throw new Error(`No questions available for this category`);
    }

    if (questions.length < count) {
      console.warn(`Not enough questions available. Requested ${count}, found ${questions.length}. Returning all available questions.`);
    }

    // Shuffle and select (return all if less than requested count)
    const shuffled = questions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, Math.min(count, questions.length));

    // Parse JSON options string to array
    return selectedQuestions.map(q => ({
      ...q,
      options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
    }));
  } catch (error) {
    console.error('Error getting random questions for assessment:', error);
    throw error;
  }
}

/**
 * Get question statistics
 */
async function getQuestionStats(questionId) {
  try {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        category: {
          select: { name: true }
        }
      }
    });

    if (!question) {
      throw new Error('Question not found');
    }

    // Get answer statistics from assessments
    const answers = await prisma.assessmentAnswer.findMany({
      where: { questionId: questionId },
      select: {
        selectedAnswer: true,
        isCorrect: true,
        assessment: {
          select: {
            status: true
          }
        }
      }
    });

    // Filter only completed assessments
    const completedAnswers = answers.filter(answer => answer.assessment.status === 'COMPLETED');

    const totalAnswers = completedAnswers.length;
    const correctAnswers = completedAnswers.filter(answer => answer.isCorrect).length;
    const incorrectAnswers = totalAnswers - correctAnswers;

    // Count answers by option
    const answerDistribution = [0, 0, 0, 0];
    completedAnswers.forEach(answer => {
      if (answer.selectedAnswer >= 0 && answer.selectedAnswer <= 3) {
        answerDistribution[answer.selectedAnswer]++;
      }
    });

    return {
      questionId: question.id,
      categoryName: question.category.name,
      difficulty: question.difficulty,
      totalTimesAnswered: totalAnswers,
      correctAnswers,
      incorrectAnswers,
      accuracyRate: totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0,
      answerDistribution: answerDistribution.map((count, index) => ({
        option: index,
        optionText: question.options[index],
        count,
        percentage: totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0,
        isCorrect: index === question.correctAnswer
      })),
      isActive: question.isActive
    };
  } catch (error) {
    console.error('Error getting question stats:', error);
    throw error;
  }
}

/**
 * Search questions by text
 */
async function searchQuestions(searchTerm, categoryId = null, difficulty = null, limit = 20, offset = 0) {
  try {
    const whereClause = {
      isActive: true,
      OR: [
        { question: { contains: searchTerm, mode: 'insensitive' } },
        { explanation: { contains: searchTerm, mode: 'insensitive' } },
        { tags: { has: searchTerm } }
      ]
    };

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    if (difficulty) {
      whereClause.difficulty = difficulty;
    }

    const questions = await prisma.question.findMany({
      where: whereClause,
      select: {
        id: true,
        question: true,
        options: true,
        difficulty: true,
        tags: true,
        category: {
          select: {
            name: true
          }
        },
        createdAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.question.count({
      where: whereClause
    });

    return {
      questions,
      searchTerm,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    };
  } catch (error) {
    console.error('Error searching questions:', error);
    throw new Error('Failed to search questions');
  }
}

module.exports = {
  getQuestionsByCategory,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getRandomQuestionsForAssessment,
  getQuestionStats,
  searchQuestions
};