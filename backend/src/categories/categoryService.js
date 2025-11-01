const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Get all active categories with question counts
 */
async function getAllCategories() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { questions: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      iconUrl: category.iconUrl,
      difficulty: category.difficulty,
      isActive: category.isActive,
      questionCount: category._count.questions,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

/**
 * Get category by ID with question count
 */
async function getCategoryById(categoryId) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { questions: true }
        }
      }
    });

    if (!category) {
      throw new Error('Category not found');
    }

    return {
      id: category.id,
      name: category.name,
      description: category.description,
      iconUrl: category.iconUrl,
      difficulty: category.difficulty,
      isActive: category.isActive,
      questionCount: category._count.questions,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt
    };
  } catch (error) {
    console.error('Error fetching category by ID:', error);
    throw error;
  }
}

/**
 * Create a new category
 */
async function createCategory(categoryData) {
  try {
    const { name, description, iconUrl, difficulty } = categoryData;

    // Validate required fields
    if (!name || !difficulty) {
      throw new Error('Name and difficulty are required');
    }

    // Check if category with same name already exists
    const existingCategory = await prisma.category.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } }
    });

    if (existingCategory) {
      throw new Error('Category with this name already exists');
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        iconUrl: iconUrl?.trim() || null,
        difficulty: difficulty,
        isActive: true
      }
    });

    return {
      id: category.id,
      name: category.name,
      description: category.description,
      iconUrl: category.iconUrl,
      difficulty: category.difficulty,
      isActive: category.isActive,
      questionCount: 0,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt
    };
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
}

/**
 * Update an existing category
 */
async function updateCategory(categoryId, updateData) {
  try {
    const { name, description, iconUrl, difficulty, isActive } = updateData;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!existingCategory) {
      throw new Error('Category not found');
    }

    // If updating name, check for duplicates
    if (name && name !== existingCategory.name) {
      const duplicateCategory = await prisma.category.findFirst({
        where: {
          name: { equals: name, mode: 'insensitive' },
          id: { not: categoryId }
        }
      });

      if (duplicateCategory) {
        throw new Error('Category with this name already exists');
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(iconUrl !== undefined && { iconUrl: iconUrl?.trim() || null }),
        ...(difficulty && { difficulty }),
        ...(isActive !== undefined && { isActive })
      },
      include: {
        _count: {
          select: { questions: true }
        }
      }
    });

    return {
      id: updatedCategory.id,
      name: updatedCategory.name,
      description: updatedCategory.description,
      iconUrl: updatedCategory.iconUrl,
      difficulty: updatedCategory.difficulty,
      isActive: updatedCategory.isActive,
      questionCount: updatedCategory._count.questions,
      createdAt: updatedCategory.createdAt,
      updatedAt: updatedCategory.updatedAt
    };
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
}

/**
 * Delete a category (soft delete by setting isActive to false)
 */
async function deleteCategory(categoryId) {
  try {
    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { questions: true }
        }
      }
    });

    if (!existingCategory) {
      throw new Error('Category not found');
    }

    // Check if category has questions
    if (existingCategory._count.questions > 0) {
      // Soft delete - just deactivate
      const updatedCategory = await prisma.category.update({
        where: { id: categoryId },
        data: { isActive: false }
      });

      return {
        id: updatedCategory.id,
        deleted: false,
        deactivated: true,
        message: 'Category deactivated due to existing questions'
      };
    } else {
      // Hard delete if no questions
      await prisma.category.delete({
        where: { id: categoryId }
      });

      return {
        id: categoryId,
        deleted: true,
        deactivated: false,
        message: 'Category permanently deleted'
      };
    }
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
}

/**
 * Get category statistics
 */
async function getCategoryStats(categoryId) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        questions: {
          select: {
            difficulty: true,
            tags: true
          }
        },
        assessments: {
          where: { status: 'COMPLETED' },
          select: {
            score: true,
            completedAt: true
          }
        }
      }
    });

    if (!category) {
      throw new Error('Category not found');
    }

    // Calculate question statistics
    const questionStats = {
      total: category.questions.length,
      beginner: category.questions.filter(q => q.difficulty === 'beginner').length,
      intermediate: category.questions.filter(q => q.difficulty === 'intermediate').length,
      advanced: category.questions.filter(q => q.difficulty === 'advanced').length
    };

    // Calculate assessment statistics
    const completedAssessments = category.assessments;
    const assessmentStats = {
      totalAssessments: completedAssessments.length,
      averageScore: completedAssessments.length > 0
        ? Math.round(completedAssessments.reduce((sum, a) => sum + a.score, 0) / completedAssessments.length)
        : 0,
      highestScore: completedAssessments.length > 0
        ? Math.max(...completedAssessments.map(a => a.score))
        : 0,
      lowestScore: completedAssessments.length > 0
        ? Math.min(...completedAssessments.map(a => a.score))
        : 0
    };

    // Get popular tags
    const allTags = category.questions.flatMap(q => q.tags || []);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});

    const popularTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    return {
      categoryId: category.id,
      categoryName: category.name,
      questionStats,
      assessmentStats,
      popularTags,
      isActive: category.isActive
    };
  } catch (error) {
    console.error('Error getting category stats:', error);
    throw error;
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryStats
};