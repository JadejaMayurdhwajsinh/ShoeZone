const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/category.controller');
const { protect, shopOwnerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Validation rules
const categoryValidation = [
    body('name').notEmpty().withMessage('Category name is required')
];

// Public routes
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategory);

// Protected routes (Shop Owner only)
router.post('/', protect, shopOwnerOnly, upload.single('image'), categoryValidation, categoryController.createCategory);
router.put('/:id', protect, shopOwnerOnly, upload.single('image'), categoryController.updateCategory);
router.delete('/:id', protect, shopOwnerOnly, categoryController.deleteCategory);

module.exports = router;
