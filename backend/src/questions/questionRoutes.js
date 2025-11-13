const { Router } = require('express');
const questionController = require('./questionController');
const { authenticateToken } = require('../middleware/auth');

const router = Router();

// Guest routes (no authentication required)
// GET /api/questions/guest - Get random questions for guest assessment
router.get('/guest', questionController.getGuestQuestions);

// All other question routes require authentication
router.use(authenticateToken);

// GET /api/questions/search - Search questions
router.get('/search', questionController.searchQuestions);

// GET /api/questions/category/:categoryId - Get questions by category
router.get('/category/:categoryId', questionController.getQuestionsByCategory);

// GET /api/questions/:questionId - Get question by ID
router.get('/:questionId', questionController.getQuestionById);

// POST /api/questions - Create new question (admin only in future)
router.post('/', questionController.createQuestion);

// PUT /api/questions/:questionId - Update question (admin only in future)
router.put('/:questionId', questionController.updateQuestion);

// DELETE /api/questions/:questionId - Delete question (admin only in future)
router.delete('/:questionId', questionController.deleteQuestion);

// GET /api/questions/:questionId/stats - Get question statistics
router.get('/:questionId/stats', questionController.getQuestionStats);

module.exports = router;