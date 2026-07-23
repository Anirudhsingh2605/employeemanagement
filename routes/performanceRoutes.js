const express = require('express');
const router = express.Router();
const performanceController = require('../controllers/performanceController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

// Employee routes
router.get('/my', verifyToken, verifyRole(['Employee', 'Manager']), performanceController.getMyPerformance);
router.post('/', verifyToken, verifyRole(['Employee', 'Manager']), performanceController.createPerformance);
router.put('/:id', verifyToken, verifyRole(['Employee', 'Manager']), performanceController.updatePerformance);

// Admin/Manager routes
router.get('/all', verifyToken, verifyRole(['Super Admin', 'Admin', 'Manager', 'HR Admin', 'Auditor']), performanceController.getAllPerformance);

module.exports = router;
