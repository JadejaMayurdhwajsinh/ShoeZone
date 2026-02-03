const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const orderController = require('../controllers/order.controller');
const { protect, shopOwnerOnly } = require('../middleware/auth');

// Validation rules
const orderValidation = [
  body('items').isArray().withMessage('Items must be an array'),
  body('customer.fullName').notEmpty().trim().withMessage('Full name is required'),
  body('customer.email').isEmail().withMessage('Valid email is required'),
  body('customer.phone').notEmpty().trim().withMessage('Phone number is required'),
  body('customer.address').notEmpty().trim().withMessage('Address is required'),
  body('customer.city').notEmpty().trim().withMessage('City is required'),
  body('customer.state').notEmpty().trim().withMessage('State is required'),
  body('customer.postalCode').notEmpty().trim().withMessage('Postal code is required'),
  body('subtotal').isNumeric().withMessage('Subtotal must be a number'),
  body('tax').isNumeric().withMessage('Tax must be a number'),
  body('totalAmount').isNumeric().withMessage('Total amount must be a number')
];

// Public/Private routes
router.post('/', protect, orderValidation, orderController.createOrder);

// Specific routes before generic ones
router.get('/user/my-orders', protect, orderController.getUserOrders);
router.get('/stats/overview', protect, shopOwnerOnly, orderController.getOrderStats);

// Admin only routes
router.get('/', protect, shopOwnerOnly, orderController.getOrders);
router.get('/:id', protect, orderController.getOrder);
router.put('/:id', protect, shopOwnerOnly, orderController.updateOrder);
router.delete('/:id', protect, shopOwnerOnly, orderController.deleteOrder);

module.exports = router;
