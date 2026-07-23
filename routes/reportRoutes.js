const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.get('/dashboard', verifyToken, verifyRole(['Super Admin', 'HR Admin']), reportController.getDashboardMetrics);

module.exports = router;
