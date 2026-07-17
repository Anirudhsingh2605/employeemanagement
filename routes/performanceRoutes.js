const express = require('express');
const router = express.Router();
const performanceController = require('../controllers/performanceController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

// Employee routes
router.get('/my', verifyToken, verifyRole(['Employee', 'Manager']), performanceController.getMyPerformance);
router.post('/', verifyToken, performanceController.createPerformance);
router.put('/:id', verifyToken, performanceController.updatePerformance);

// Admin/HR/Manager routes
router.get('/all', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR', 'Manager']), performanceController.getAllPerformance);

module.exports = router;
