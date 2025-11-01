const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Get all categories with question counts
 */
async function getAllCategories() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            questions: {
              where: { isActive: true }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      slug: category.slug,
      color: category.color,
      icon: category.icon,
      questionCount: category._count.questions,
      createdAt: category.createdAt
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

/**
 * Get category by ID
 */
async function getCategoryById(categoryId) {
  try {
    const category = await prisma.category.findUnique({
      where: {
        id: categoryId,
        isActive: true
      },
      include: {
        _count: {
          select: {
            questions: {
              where: { isActive: true }
            }
          }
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
      slug: category.slug,
      color: category.color,
      icon: category.icon,
      questionCount: category._count.questions,
      createdAt: category.createdAt
    };
  } catch (error) {
    console.error('Error fetching category by ID:', error);
    throw error;
  }
}

/**
 * Get category by slug
 */
async function getCategoryBySlug(slug) {
  try {
    const category = await prisma.category.findUnique({
      where: {
        slug: slug,
        isActive: true
      },
      include: {
        _count: {
          select: {
            questions: {
              where: { isActive: true }
            }
          }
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
      slug: category.slug,
      color: category.color,
      icon: category.icon,
      questionCount: category._count.questions,
      createdAt: category.createdAt
    };
  } catch (error) {
    console.error('Error fetching category by slug:', error);
    throw error;
  }
}

/**
 * Create a new category
 */
async function createCategory(categoryData) {
  try {
    const { name, description, slug, color, icon } = categoryData;

    // Validate required fields
    if (!name || !slug) {
      throw new Error('Name and slug are required');
    }

    // Check if slug already exists
    const existingCategory = await prisma.category.findUnique({
      where: { slug }
    });

    if (existingCategory) {
      throw new Error('Category with this slug already exists');
    }

    const newCategory = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null,
        slug: slug.toLowerCase().trim(),
        color: color || '#3B82F6',
        icon: icon || 'folder',
        isActive: true
      }
    });

    return {
      id: newCategory.id,
      name: newCategory.name,
      description: newCategory.description,
      slug: newCategory.slug,
      color: newCategory.color,
      icon: newCategory.icon,
      questionCount: 0,
      createdAt: newCategory.createdAt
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
    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!existingCategory) {
      throw new Error('Category not found');
    }

    const { name, description, slug, color, icon, isActive } = updateData;

    // If updating slug, check it's not already taken
    if (slug && slug !== existingCategory.slug) {
      const slugExists = await prisma.category.findUnique({
        where: { slug: slug.toLowerCase().trim() }
      });

      if (slugExists) {
        throw new Error('Category with this slug already exists');
      }
    }

    const updateFields = {};
    if (name) updateFields.name = name.trim();
    if (description !== undefined) updateFields.description = description ? description.trim() : null;
    if (slug) updateFields.slug = slug.toLowerCase().trim();
    if (color) updateFields.color = color;
    if (icon) updateFields.icon = icon;
    if (isActive !== undefined) updateFields.isActive = isActive;

    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: updateFields,
      include: {
        _count: {
          select: {
            questions: {
              where: { isActive: true }
            }
          }
        }
      }
    });

    return {
      id: updatedCategory.id,
      name: updatedCategory.name,
      description: updatedCategory.description,
      slug: updatedCategory.slug,
      color: updatedCategory.color,
      icon: updatedCategory.icon,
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
 * Delete a category (soft delete)
 */
async function deleteCategory(categoryId) {
  try {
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
          where: { isActive: true },
          select: {
            difficulty: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            questions: {
              where: { isActive: true }
            }
          }
        }
      }
    });

    if (!category) {
      throw new Error('Category not found');
    }

    // Count questions by difficulty
    const difficultyCount = {
      beginner: 0,
      intermediate: 0,
      advanced: 0
    };

    category.questions.forEach(question => {
      if (difficultyCount.hasOwnProperty(question.difficulty)) {
        difficultyCount[question.difficulty]++;
      }
    });

    // Get assessment statistics
    const assessments = await prisma.assessment.findMany({
      where: { categoryId: categoryId },
      select: {
        status: true,
        score: true,
        createdAt: true
      }
    });

    const completedAssessments = assessments.filter(a => a.status === 'COMPLETED');
    const averageScore = completedAssessments.length > 0
      ? Math.round(completedAssessments.reduce((sum, a) => sum + a.score, 0) / completedAssessments.length)
      : 0;

    return {
      categoryId: category.id,
      categoryName: category.name,
      totalQuestions: category._count.questions,
      questionsByDifficulty: difficultyCount,
      totalAssessments: assessments.length,
      completedAssessments: completedAssessments.length,
      averageScore,
      lastQuestionAdded: category.questions.length > 0
        ? Math.max(...category.questions.map(q => new Date(q.createdAt).getTime()))
        : null
    };
  } catch (error) {
    console.error('Error getting category stats:', error);
    throw error;
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryStats
};