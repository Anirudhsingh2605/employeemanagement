const { Notification } = require('../models');

// Get all notifications for an employee
exports.getEmployeeNotifications = async (req, res) => {
  try {
    const { id } = req.params; // Employee ID
    const notifications = await Notification.findAll({
      where: { employee_id: id },
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications' });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await notification.destroy();
    res.status(200).json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Error deleting notification' });
  }
};

// Mark all notifications as read for an employee
exports.markAllAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.update(
      { is_read: true },
      { where: { employee_id: id, is_read: false } }
    );
    res.status(200).json({ message: 'Notifications marked as read' });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    res.status(500).json({ message: 'Error marking notifications as read' });
  }
};
