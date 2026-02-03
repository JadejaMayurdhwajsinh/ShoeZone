const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const productController = require('../controllers/product.controller');
const { protect, shopOwnerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Validation rules
const productValidation = [
    body('name').notEmpty().withMessage('Product name is required'),
    body('description').notEmpty().withMessage('Product description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('category').notEmpty().withMessage('Category is required'),
    body('brand').notEmpty().withMessage('Brand is required')
];

// Public routes
router.get('/', productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/brand/:brandId', productController.getProductsByBrand);
router.get('/:id', productController.getProduct);

// Protected routes (Shop Owner only)
router.post('/', protect, shopOwnerOnly, upload.array('images', 5), productValidation, productController.createProduct);
router.put('/:id', protect, shopOwnerOnly, upload.array('images', 5), productController.updateProduct);
router.delete('/:id', protect, shopOwnerOnly, productController.deleteProduct);
router.patch('/:id/stock', protect, shopOwnerOnly, productController.updateStock);

module.exports = router;
