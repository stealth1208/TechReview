const questionService = require('./questionService');

/**
 * Get questions by category
 */
async function getQuestionsByCategory(req, res) {
  try {
    const { categoryId } = req.params;
    const { limit = 20, offset = 0, difficulty } = req.query;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    const result = await questionService.getQuestionsByCategory(
      categoryId,
      parseInt(limit),
      parseInt(offset),
      difficulty
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in getQuestionsByCategory controller:', error);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch questions'
    });
  }
}

/**
 * Get question by ID
 */
async function getQuestionById(req, res) {
  try {
    const { questionId } = req.params;
    const { includeAnswer = false } = req.query;

    if (!questionId) {
      return res.status(400).json({
        error: 'MISSING_QUESTION_ID',
        message: 'Question ID is required'
      });
    }

    const question = await questionService.getQuestionById(
      questionId,
      includeAnswer === 'true'
    );

    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('Error in getQuestionById controller:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        error: 'QUESTION_NOT_FOUND',
        message: 'Question not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch question'
    });
  }
}

/**
 * Create a new question
 */
async function createQuestion(req, res) {
  try {
    const questionData = req.body;

    const newQuestion = await questionService.createQuestion(questionData);

    res.status(201).json({
      success: true,
      data: newQuestion,
      message: 'Question created successfully'
    });
  } catch (error) {
    console.error('Error in createQuestion controller:', error);

    if (error.message.includes('Missing required fields') ||
      error.message.includes('Options must be') ||
      error.message.includes('Correct answer must be') ||
      error.message === 'Category not found') {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to create question'
    });
  }
}

/**
 * Update an existing question
 */
async function updateQuestion(req, res) {
  try {
    const { questionId } = req.params;
    const updateData = req.body;

    if (!questionId) {
      return res.status(400).json({
        error: 'MISSING_QUESTION_ID',
        message: 'Question ID is required'
      });
    }

    const updatedQuestion = await questionService.updateQuestion(questionId, updateData);

    res.json({
      success: true,
      data: updatedQuestion,
      message: 'Question updated successfully'
    });
  } catch (error) {
    console.error('Error in updateQuestion controller:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        error: 'QUESTION_NOT_FOUND',
        message: 'Question not found'
      });
    }

    if (error.message.includes('Options must be') ||
      error.message.includes('Correct answer must be')) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to update question'
    });
  }
}

/**
 * Delete a question
 */
async function deleteQuestion(req, res) {
  try {
    const { questionId } = req.params;

    if (!questionId) {
      return res.status(400).json({
        error: 'MISSING_QUESTION_ID',
        message: 'Question ID is required'
      });
    }

    const result = await questionService.deleteQuestion(questionId);

    res.json({
      success: true,
      data: result,
      message: result.deleted ? 'Question deleted successfully' : 'Question deactivated successfully'
    });
  } catch (error) {
    console.error('Error in deleteQuestion controller:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        error: 'QUESTION_NOT_FOUND',
        message: 'Question not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to delete question'
    });
  }
}

/**
 * Get question statistics
 */
async function getQuestionStats(req, res) {
  try {
    const { questionId } = req.params;

    if (!questionId) {
      return res.status(400).json({
        error: 'MISSING_QUESTION_ID',
        message: 'Question ID is required'
      });
    }

    const stats = await questionService.getQuestionStats(questionId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in getQuestionStats controller:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        error: 'QUESTION_NOT_FOUND',
        message: 'Question not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch question statistics'
    });
  }
}

/**
 * Search questions
 */
async function searchQuestions(req, res) {
  try {
    const {
      q: searchTerm,
      categoryId,
      difficulty,
      limit = 20,
      offset = 0
    } = req.query;

    if (!searchTerm || searchTerm.trim().length === 0) {
      return res.status(400).json({
        error: 'MISSING_SEARCH_TERM',
        message: 'Search term is required'
      });
    }

    const result = await questionService.searchQuestions(
      searchTerm.trim(),
      categoryId,
      difficulty,
      parseInt(limit),
      parseInt(offset)
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in searchQuestions controller:', error);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to search questions'
    });
  }
}

/**
 * Get random questions for guest users (no authentication required)
 * This endpoint returns questions without the correct answer index
 * For use in guest assessment mode
 */
async function getGuestQuestions(req, res) {
  try {
    const { categoryId } = req.query;
    const count = parseInt(req.query.count) || 20;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    if (count < 1 || count > 50) {
      return res.status(400).json({
        error: 'INVALID_COUNT',
        message: 'Count must be between 1 and 50'
      });
    }

    const questions = await questionService.getRandomQuestionsForAssessment(categoryId, count);

    // Remove correct answer index from questions for guest users
    const guestQuestions = questions.map(q => {
      const { correctAnswerIndex, ...questionWithoutAnswer } = q;
      return questionWithoutAnswer;
    });

    res.json({
      success: true,
      data: {
        questions: guestQuestions,
        count: guestQuestions.length,
        categoryId
      }
    });
  } catch (error) {
    console.error('Error in getGuestQuestions controller:', error);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch guest questions'
    });
  }
}

module.exports = {
  getQuestionsByCategory,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionStats,
  searchQuestions,
  getGuestQuestions
};