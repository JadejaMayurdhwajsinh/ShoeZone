const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const { protect, shopOwnerOnly } = require('../middleware/auth');

// Validation rules
const createUserValidation = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['customer', 'shopowner']).withMessage('Invalid role')
];

// All routes require authentication and shop owner role
router.use(protect);
router.use(shopOwnerOnly);

// Routes
router.route('/')
    .get(userController.getUsers)
    .post(createUserValidation, userController.createUser);

router.route('/:id')
    .get(userController.getUser)
    .put(userController.updateUser)
    .delete(userController.deleteUser);

router.patch('/:id/toggle-status', userController.toggleUserStatus);

module.exports = router;
