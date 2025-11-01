const express = require('express');
const questionGenerator = require('../questions/generator');
const { authenticateAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply admin authentication to all routes
router.use(authenticateAdmin);

/**
 * Test AI service connection
 */
router.get('/test-ai', async (req, res) => {
  try {
    const testResult = await questionGenerator.testAIConnection();
    res.json(testResult);
  } catch (error) {
    console.error('Error testing AI connection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test AI connection',
      details: error.message
    });
  }
});

/**
 * Generate questions for a specific category
 */
router.post('/generate/category/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { count = 5, difficulties, topics } = req.body;

    const options = {};
    if (difficulties) options.difficulties = difficulties;
    if (topics) options.topics = topics;

    const result = await questionGenerator.generateQuestionsForCategory(
      parseInt(categoryId),
      count,
      options
    );

    res.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('Error generating questions for category:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate questions for category',
      details: error.message
    });
  }
});

/**
 * Generate questions for all categories
 */
router.post('/generate/all', async (req, res) => {
  try {
    const { questionsPerCategory = 5 } = req.body;

    const result = await questionGenerator.generateQuestionsForAllCategories(questionsPerCategory);

    res.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('Error generating questions for all categories:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate questions for all categories',
      details: error.message
    });
  }
});

/**
 * Generate fallback questions for a category
 */
router.post('/generate/fallback/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { count = 1 } = req.body;

    const questions = await questionGenerator.generateFallbackQuestions(
      parseInt(categoryId),
      count
    );

    res.json({
      success: true,
      questions,
      count: questions.length
    });
  } catch (error) {
    console.error('Error generating fallback questions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate fallback questions',
      details: error.message
    });
  }
});

/**
 * Validate existing questions
 */
router.get('/validate', async (req, res) => {
  try {
    const { categoryId } = req.query;

    const result = await questionGenerator.validateQuestions(
      categoryId ? parseInt(categoryId) : null
    );

    res.json({
      success: true,
      validation: result
    });
  } catch (error) {
    console.error('Error validating questions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to validate questions',
      details: error.message
    });
  }
});

/**
 * Get generation statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await questionGenerator.getGenerationStats();

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting generation stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get generation statistics',
      details: error.message
    });
  }
});

module.exports = router;