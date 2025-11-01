const categoryService = require('./categoryService');

/**
 * Get all categories
 */
async function getAllCategories(req, res) {
  try {
    const categories = await categoryService.getAllCategories();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllCategories controller:', error);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch categories'
    });
  }
}

/**
 * Get category by ID
 */
async function getCategoryById(req, res) {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    const category = await categoryService.getCategoryById(categoryId);

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryById controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'CATEGORY_NOT_FOUND',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch category'
    });
  }
}

/**
 * Get category by slug
 */
async function getCategoryBySlug(req, res) {
  try {
    const { slug } = req.params;

    if (!slug) {
      return res.status(400).json({
        error: 'MISSING_SLUG',
        message: 'Category slug is required'
      });
    }

    const category = await categoryService.getCategoryBySlug(slug);

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryBySlug controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'CATEGORY_NOT_FOUND',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch category'
    });
  }
}

/**
 * Create a new category
 */
async function createCategory(req, res) {
  try {
    const categoryData = req.body;

    const newCategory = await categoryService.createCategory(categoryData);

    res.status(201).json({
      success: true,
      data: newCategory,
      message: 'Category created successfully'
    });
  } catch (error) {
    console.error('Error in createCategory controller:', error);

    if (error.message.includes('Name and slug are required') ||
      error.message === 'Category with this slug already exists') {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to create category'
    });
  }
}

/**
 * Update an existing category
 */
async function updateCategory(req, res) {
  try {
    const { categoryId } = req.params;
    const updateData = req.body;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    const updatedCategory = await categoryService.updateCategory(categoryId, updateData);

    res.json({
      success: true,
      data: updatedCategory,
      message: 'Category updated successfully'
    });
  } catch (error) {
    console.error('Error in updateCategory controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'CATEGORY_NOT_FOUND',
        message: 'Category not found'
      });
    }

    if (error.message === 'Category with this slug already exists') {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to update category'
    });
  }
}

/**
 * Delete a category
 */
async function deleteCategory(req, res) {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    const result = await categoryService.deleteCategory(categoryId);

    res.json({
      success: true,
      data: result,
      message: result.deleted ? 'Category deleted successfully' : 'Category deactivated successfully'
    });
  } catch (error) {
    console.error('Error in deleteCategory controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'CATEGORY_NOT_FOUND',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to delete category'
    });
  }
}

/**
 * Get category statistics
 */
async function getCategoryStats(req, res) {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      return res.status(400).json({
        error: 'MISSING_CATEGORY_ID',
        message: 'Category ID is required'
      });
    }

    const stats = await categoryService.getCategoryStats(categoryId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in getCategoryStats controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'CATEGORY_NOT_FOUND',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch category statistics'
    });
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