const { PrismaClient } = require('@prisma/client');
const aiService = require('../services/aiService');

const prisma = new PrismaClient();

/**
 * Generate and save questions for a specific category
 */
async function generateQuestionsForCategory(categoryId, count = 5, options = {}) {
  try {
    // Get category information
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      throw new Error(`Category with id ${categoryId} not found`);
    }

    console.log(`Generating ${count} questions for category: ${category.name}`);

    // Generate questions using AI service
    const result = await aiService.generateQuestions(category.name, count, options);

    const savedQuestions = [];
    const errors = [];

    // Save successful questions to database
    for (const questionData of result.questions) {
      try {
        const savedQuestion = await prisma.question.create({
          data: {
            question: questionData.question,
            options: questionData.options,
            correctAnswer: questionData.correctAnswer,
            explanation: questionData.explanation,
            difficulty: questionData.difficulty,
            tags: questionData.tags,
            categoryId: categoryId,
            source: questionData.source || 'ai-generated',
            metadata: {
              generatedAt: questionData.generatedAt,
              topic: questionData.topic || 'general'
            }
          }
        });

        savedQuestions.push(savedQuestion);
        console.log(`✓ Saved question ${savedQuestion.id}: ${questionData.question.substring(0, 50)}...`);
      } catch (saveError) {
        console.error('Error saving question:', saveError);
        errors.push({
          question: questionData.question.substring(0, 50) + '...',
          error: saveError.message
        });
      }
    }

    return {
      categoryName: category.name,
      totalRequested: count,
      generated: result.successCount,
      saved: savedQuestions.length,
      generationErrors: result.errors,
      saveErrors: errors,
      questions: savedQuestions
    };

  } catch (error) {
    console.error('Error in generateQuestionsForCategory:', error);
    throw error;
  }
}

/**
 * Generate questions for all categories
 */
async function generateQuestionsForAllCategories(questionsPerCategory = 5) {
  try {
    const categories = await prisma.category.findMany();
    const results = [];

    console.log(`Generating ${questionsPerCategory} questions for each of ${categories.length} categories...`);

    for (const category of categories) {
      try {
        console.log(`\n--- Processing category: ${category.name} ---`);
        const result = await generateQuestionsForCategory(category.id, questionsPerCategory);
        results.push(result);

        // Add delay between categories to avoid rate limiting
        if (categories.indexOf(category) < categories.length - 1) {
          console.log('Waiting 2 seconds before next category...');
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } catch (error) {
        console.error(`Failed to generate questions for ${category.name}:`, error.message);
        results.push({
          categoryName: category.name,
          error: error.message,
          generated: 0,
          saved: 0
        });
      }
    }

    // Summary
    const totalGenerated = results.reduce((sum, result) => sum + (result.generated || 0), 0);
    const totalSaved = results.reduce((sum, result) => sum + (result.saved || 0), 0);

    console.log(`\n=== Generation Summary ===`);
    console.log(`Total questions generated: ${totalGenerated}`);
    console.log(`Total questions saved: ${totalSaved}`);

    return {
      summary: {
        totalGenerated,
        totalSaved,
        categoriesProcessed: categories.length
      },
      results
    };

  } catch (error) {
    console.error('Error in generateQuestionsForAllCategories:', error);
    throw error;
  }
}

/**
 * Generate fallback questions for a category when AI generation fails
 */
async function generateFallbackQuestions(categoryId, count = 1) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      throw new Error(`Category with id ${categoryId} not found`);
    }

    const questions = [];

    for (let i = 0; i < count; i++) {
      try {
        const fallbackData = aiService.generateFallbackQuestion(category.name);

        const savedQuestion = await prisma.question.create({
          data: {
            question: fallbackData.question,
            options: fallbackData.options,
            correctAnswer: fallbackData.correctAnswer,
            explanation: fallbackData.explanation,
            difficulty: fallbackData.difficulty,
            tags: fallbackData.tags,
            categoryId: categoryId,
            source: 'fallback',
            metadata: {
              generatedAt: fallbackData.generatedAt
            }
          }
        });

        questions.push(savedQuestion);
      } catch (error) {
        console.error(`Failed to create fallback question ${i + 1}:`, error);
      }
    }

    return questions;

  } catch (error) {
    console.error('Error in generateFallbackQuestions:', error);
    throw error;
  }
}

/**
 * Validate and curate existing questions
 */
async function validateQuestions(categoryId = null) {
  try {
    const whereClause = categoryId ? { categoryId } : {};
    const questions = await prisma.question.findMany({
      where: whereClause,
      include: {
        category: true
      }
    });

    const validationResults = [];

    for (const question of questions) {
      const validation = aiService.validateQuestionData({
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        difficulty: question.difficulty,
        tags: question.tags
      });

      validationResults.push({
        id: question.id,
        question: question.question.substring(0, 50) + '...',
        category: question.category.name,
        isValid: validation.isValid,
        errors: validation.errors
      });
    }

    const invalidQuestions = validationResults.filter(result => !result.isValid);

    return {
      totalQuestions: questions.length,
      validQuestions: validationResults.length - invalidQuestions.length,
      invalidQuestions: invalidQuestions.length,
      invalidQuestionDetails: invalidQuestions
    };

  } catch (error) {
    console.error('Error in validateQuestions:', error);
    throw error;
  }
}

/**
 * Get generation statistics
 */
async function getGenerationStats() {
  try {
    const stats = await prisma.question.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    const categoryStats = await prisma.question.groupBy({
      by: ['categoryId'],
      _count: {
        id: true
      }
    });

    const categories = await prisma.category.findMany();
    const categoryStatsWithNames = categoryStats.map(stat => {
      const category = categories.find(cat => cat.id === stat.categoryId);
      return {
        categoryName: category ? category.name : 'Unknown',
        questionCount: stat._count.id
      };
    });

    return {
      totalQuestions: await prisma.question.count(),
      bySource: stats.map(stat => ({
        source: stat.source,
        count: stat._count.id
      })),
      byCategory: categoryStatsWithNames
    };

  } catch (error) {
    console.error('Error in getGenerationStats:', error);
    throw error;
  }
}

/**
 * Test AI service connection
 */
async function testAIConnection() {
  try {
    const testResult = await aiService.testConnection();
    return testResult;
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  generateQuestionsForCategory,
  generateQuestionsForAllCategories,
  generateFallbackQuestions,
  validateQuestions,
  getGenerationStats,
  testAIConnection
};