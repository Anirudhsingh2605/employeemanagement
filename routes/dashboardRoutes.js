const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.use(verifyToken);
// Only Admin/HR can view admin dashboard stats
router.get('/stats', dashboardController.getAdminDashboardStats);

// Employee can view their own dashboard stats
router.get('/employee-stats', dashboardController.getEmployeeDashboardStats);

module.exports = router;
