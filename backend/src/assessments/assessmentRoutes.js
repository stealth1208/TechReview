const express = require('express');
const assessmentController = require('./assessmentController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all assessment routes
router.use(authenticateToken);

/**
 * Start a new assessment
 * POST /assessments/start
 * Body: { categoryId: number }
 */
router.post('/start', assessmentController.startAssessment);

/**
 * Get assessment questions with progress
 * GET /assessments/:id/questions
 */
router.get('/:id/questions', assessmentController.getAssessmentQuestions);

/**
 * Submit answer for a specific question
 * POST /assessments/:id/answer
 * Body: { questionId: number, selectedAnswer: number }
 */
router.post('/:id/answer', assessmentController.submitAnswer);

/**
 * Submit/Complete the assessment
 * POST /assessments/:id/submit
 */
router.post('/:id/submit', assessmentController.submitAssessment);

/**
 * Get detailed results for a completed assessment
 * GET /assessments/:id/results
 */
router.get('/:id/results', assessmentController.getAssessmentResults);

/**
 * Get user's assessment history
 * GET /assessments/history
 * Query params: limit (optional, default 10, max 50), offset (optional, default 0)
 */
router.get('/history', assessmentController.getUserAssessments);

module.exports = router;