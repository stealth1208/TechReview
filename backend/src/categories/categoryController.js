const categoryService = require('./categoryService.js');

/**
 * Get all categories
 * GET /categories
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
      error: 'Internal Server Error',
      message: 'Failed to fetch categories'
    });
  }
}

/**
 * Get category by ID
 * GET /categories/:id
 */
async function getCategoryById(req, res) {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID must be a valid number'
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
        error: 'Not Found',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch category'
    });
  }
}

/**
 * Create new category
 * POST /categories
 */
async function createCategory(req, res) {
  try {
    const categoryData = req.body;
    const category = await categoryService.createCategory(categoryData);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in createCategory controller:', error);

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }

    if (error.message.includes('required')) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create category'
    });
  }
}

/**
 * Update existing category
 * PUT /categories/:id
 */
async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID must be a valid number'
      });
    }

    const updateData = req.body;
    const category = await categoryService.updateCategory(categoryId, updateData);

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in updateCategory controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Category not found'
      });
    }

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update category'
    });
  }
}

/**
 * Delete category
 * DELETE /categories/:id
 */
async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID must be a valid number'
      });
    }

    const result = await categoryService.deleteCategory(categoryId);

    res.json({
      success: true,
      message: result.message,
      data: result
    });
  } catch (error) {
    console.error('Error in deleteCategory controller:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete category'
    });
  }
}

/**
 * Get category statistics
 * GET /categories/:id/stats
 */
async function getCategoryStats(req, res) {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Category ID must be a valid number'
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
        error: 'Not Found',
        message: 'Category not found'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch category statistics'
    });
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