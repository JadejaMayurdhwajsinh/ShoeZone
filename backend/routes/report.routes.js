const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getSalesReport,
    getProductReport
} = require('../controllers/report.controller');

// All routes require admin access
router.use(protect);
router.use(authorize('shopowner'));

router.get('/sales', getSalesReport);
router.get('/products', getProductReport);

module.exports = router;
