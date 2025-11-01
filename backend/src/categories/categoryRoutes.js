const { Router } = require('express');
const categoryController = require('./categoryController.js');
const { authenticateToken } = require('../middleware/auth.js');

const router = Router();

// All category routes require authentication
router.use(authenticateToken);

// GET /api/categories - Get all active categories
router.get('/', categoryController.getAllCategories);

// GET /api/categories/:id - Get category by ID
router.get('/:id', categoryController.getCategoryById);

// GET /api/categories/:id/stats - Get category with statistics
router.get('/:id/stats', categoryController.getCategoryStats);

// POST /api/categories - Create new category (admin only in future)
router.post('/', categoryController.createCategory);

// PUT /api/categories/:id - Update category (admin only in future)
router.put('/:id', categoryController.updateCategory);

// DELETE /api/categories/:id - Delete category (admin only in future)
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;