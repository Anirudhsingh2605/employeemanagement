const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

// Get notifications for an employee
router.get('/employee/:id', notificationController.getEmployeeNotifications);

// Delete a notification
router.delete('/:id', notificationController.deleteNotification);

// Mark all notifications as read
router.put('/employee/:id/read', notificationController.markAllAsRead);

module.exports = router;
