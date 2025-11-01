const assessmentService = require('./assessmentService');

/**
 * Start a new assessment
 * POST /assessments/start
 */
async function startAssessment(req, res) {
  try {
    const userId = req.user?.userId;
    const { categoryId } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    if (!categoryId) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID is required'
      });
    }

    // Validate categoryId is a number
    const categoryIdNum = parseInt(categoryId);
    if (isNaN(categoryIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID must be a valid number'
      });
    }

    const assessment = await assessmentService.startAssessment(userId, categoryIdNum);

    res.status(201).json({
      success: true,
      message: 'Assessment started successfully',
      data: assessment
    });

  } catch (error) {
    console.error('Error in startAssessment controller:', error);

    if (error.message.includes('Category not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Category not found'
      });
    }

    if (error.message.includes('Assessment already in progress')) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'You already have an assessment in progress for this category'
      });
    }

    if (error.message.includes('Not enough questions')) {
      return res.status(400).json({
        error: 'Insufficient Questions',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to start assessment'
    });
  }
}

/**
 * Get assessment questions
 * GET /assessments/:id/questions
 */
async function getAssessmentQuestions(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const assessmentIdNum = parseInt(id);
    if (isNaN(assessmentIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Assessment ID must be a valid number'
      });
    }

    const data = await assessmentService.getAssessmentQuestions(assessmentIdNum, userId);

    res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Error in getAssessmentQuestions controller:', error);

    if (error.message.includes('Assessment not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Assessment not found'
      });
    }

    if (error.message.includes('Assessment already completed')) {
      return res.status(410).json({
        error: 'Assessment Completed',
        message: 'This assessment has already been completed'
      });
    }

    if (error.message.includes('Assessment has expired')) {
      return res.status(410).json({
        error: 'Assessment Expired',
        message: 'This assessment has expired'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get assessment questions'
    });
  }
}

/**
 * Submit answer for a question
 * POST /assessments/:id/answer
 */
async function submitAnswer(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { questionId, selectedAnswer } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const assessmentIdNum = parseInt(id);
    if (isNaN(assessmentIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Assessment ID must be a valid number'
      });
    }

    if (!questionId || selectedAnswer === undefined) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Question ID and selected answer are required'
      });
    }

    const questionIdNum = parseInt(questionId);
    if (isNaN(questionIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Question ID must be a valid number'
      });
    }

    const result = await assessmentService.submitAnswer(
      assessmentIdNum,
      userId,
      questionIdNum,
      selectedAnswer
    );

    res.status(200).json({
      success: true,
      message: 'Answer submitted successfully',
      data: result
    });

  } catch (error) {
    console.error('Error in submitAnswer controller:', error);

    if (error.message.includes('Assessment not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Assessment not found'
      });
    }

    if (error.message.includes('Assessment is not in progress')) {
      return res.status(409).json({
        error: 'Invalid State',
        message: 'Assessment is not in progress'
      });
    }

    if (error.message.includes('Assessment has expired')) {
      return res.status(410).json({
        error: 'Assessment Expired',
        message: 'This assessment has expired'
      });
    }

    if (error.message.includes('Question not part of this assessment')) {
      return res.status(400).json({
        error: 'Invalid Question',
        message: 'Question is not part of this assessment'
      });
    }

    if (error.message.includes('Invalid answer choice')) {
      return res.status(400).json({
        error: 'Invalid Answer',
        message: 'Answer choice must be 0, 1, 2, or 3'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to submit answer'
    });
  }
}

/**
 * Submit/Complete assessment
 * POST /assessments/:id/submit
 */
async function submitAssessment(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const assessmentIdNum = parseInt(id);
    if (isNaN(assessmentIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Assessment ID must be a valid number'
      });
    }

    const result = await assessmentService.submitAssessment(assessmentIdNum, userId);

    res.status(200).json({
      success: true,
      message: 'Assessment completed successfully',
      data: result
    });

  } catch (error) {
    console.error('Error in submitAssessment controller:', error);

    if (error.message.includes('Assessment not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Assessment not found'
      });
    }

    if (error.message.includes('Assessment already completed')) {
      return res.status(409).json({
        error: 'Already Completed',
        message: 'Assessment has already been completed'
      });
    }

    if (error.message.includes('Assessment has expired')) {
      return res.status(410).json({
        error: 'Assessment Expired',
        message: 'This assessment has expired'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to submit assessment'
    });
  }
}

/**
 * Get assessment results
 * GET /assessments/:id/results
 */
async function getAssessmentResults(req, res) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const assessmentIdNum = parseInt(id);
    if (isNaN(assessmentIdNum)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Assessment ID must be a valid number'
      });
    }

    const results = await assessmentService.getAssessmentResults(assessmentIdNum, userId);

    res.status(200).json({
      success: true,
      data: results
    });

  } catch (error) {
    console.error('Error in getAssessmentResults controller:', error);

    if (error.message.includes('Completed assessment not found')) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Completed assessment not found'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get assessment results'
    });
  }
}

/**
 * Get user's assessment history
 * GET /assessments/history
 */
async function getUserAssessments(req, res) {
  try {
    const userId = req.user?.userId;
    const { limit = 10, offset = 0 } = req.query;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const limitNum = Math.min(parseInt(limit) || 10, 50); // Max 50 per request
    const offsetNum = Math.max(parseInt(offset) || 0, 0);

    const data = await assessmentService.getUserAssessments(userId, limitNum, offsetNum);

    res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Error in getUserAssessments controller:', error);

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get assessment history'
    });
  }
}

module.exports = {
  startAssessment,
  getAssessmentQuestions,
  submitAnswer,
  submitAssessment,
  getAssessmentResults,
  getUserAssessments
};