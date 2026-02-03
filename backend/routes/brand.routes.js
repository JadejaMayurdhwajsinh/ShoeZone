const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const brandController = require('../controllers/brand.controller');
const { protect, shopOwnerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Validation rules
const brandValidation = [
    body('name').notEmpty().withMessage('Brand name is required')
];

// Public routes
router.get('/', brandController.getBrands);
router.get('/:id', brandController.getBrand);

// Protected routes (Shop Owner only)
router.post('/', protect, shopOwnerOnly, upload.single('logo'), brandValidation, brandController.createBrand);
router.put('/:id', protect, shopOwnerOnly, upload.single('logo'), brandController.updateBrand);
router.delete('/:id', protect, shopOwnerOnly, brandController.deleteBrand);

module.exports = router;
