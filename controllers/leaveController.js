const { Leave, Employee, Notification } = require('../models');

// Apply for Leave
exports.applyLeave = async (req, res) => {
  try {
    const { employee_id, leave_type, start_date, end_date, reason } = req.body;
    
    const leave = await Leave.create({
      employee_id,
      leave_type,
      start_date,
      end_date,
      reason,
      status: 'Pending'
    });

    const newLeave = await Leave.findByPk(leave.id, {
      include: [{ model: Employee, attributes: ['first_name', 'last_name'] }]
    });

    res.status(201).json({ message: 'Leave application submitted successfully', leave: newLeave });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error applying for leave', error: error.message });
  }
};

// Get All Leaves (For Admin/HR)
exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      include: [{ model: Employee, attributes: ['first_name', 'last_name'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching leave records' });
  }
};

// Get Employee Leaves
exports.getEmployeeLeaves = async (req, res) => {
  try {
    const { id } = req.params; // Employee ID

    // Security check: Employee can only fetch their own records
    if (req.user.role === 'Employee' && parseInt(id) !== req.user.employee_id) {
      return res.status(403).json({ message: 'Forbidden: Cannot access other employee records.' });
    }

    const leaves = await Leave.findAll({
      where: { employee_id: id },
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching employee leave records' });
  }
};

// Update Leave Status (Admin/HR Approves or Rejects)
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_remarks } = req.body;
    
    const leave = await Leave.findByPk(id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    await leave.update({ status, admin_remarks });
    
    const updated = await Leave.findByPk(id, {
      include: [{ model: Employee, attributes: ['first_name', 'last_name'] }]
    });

    await Notification.create({
      employee_id: leave.employee_id,
      message: `Your leave application has been ${status.toLowerCase()}.`,
      type: 'Leave'
    });

    res.status(200).json({ message: `Leave ${status.toLowerCase()} successfully`, leave: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating leave status' });
  }
};

// Delete Leave
exports.deleteLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const leave = await Leave.findByPk(id);
    
    if (!leave) {
      return res.status(404).json({ message: 'Leave record not found' });
    }

    await leave.destroy();
    res.status(200).json({ message: 'Leave deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting leave' });
  }
};
