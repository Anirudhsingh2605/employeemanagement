const { Attendance, Employee } = require('../models');

// Mark Attendance
exports.markAttendance = async (req, res) => {
  try {
    const { employee_id, date, status, check_in, check_out, notes } = req.body;
    
    // Check if attendance already marked for this date
    const existing = await Attendance.findOne({ where: { employee_id, date } });
    if (existing) {
      return res.status(400).json({ message: 'Attendance already marked for this date' });
    }

    const attendance = await Attendance.create({
      employee_id,
      date,
      status,
      check_in,
      check_out,
      notes
    });

    // Fetch with employee details
    const newAttendance = await Attendance.findByPk(attendance.id, {
      include: [{ model: Employee, attributes: ['first_name', 'last_name'] }]
    });

    res.status(201).json({ message: 'Attendance marked successfully', attendance: newAttendance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error marking attendance', error: error.message });
  }
};

// Get All Attendance
exports.getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findAll({
      include: [{ model: Employee, attributes: ['first_name', 'last_name', 'department_id'] }],
      order: [['date', 'DESC']]
    });
    res.status(200).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching attendance records' });
  }
};

// Get Employee Attendance
exports.getEmployeeAttendance = async (req, res) => {
  try {
    const { id } = req.params; // Employee ID
    
    // Security check: Employee can only fetch their own records
    if (req.user.role === 'Employee' && parseInt(id) !== req.user.employee_id) {
      return res.status(403).json({ message: 'Forbidden: Cannot access other employee records.' });
    }

    const attendance = await Attendance.findAll({
      where: { employee_id: id },
      order: [['date', 'DESC']]
    });
    res.status(200).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching attendance records' });
  }
};

// Update Attendance
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, check_in, check_out, notes } = req.body;
    
    const attendance = await Attendance.findByPk(id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    await attendance.update({ status, check_in, check_out, notes });
    
    const updated = await Attendance.findByPk(id, {
      include: [{ model: Employee, attributes: ['first_name', 'last_name'] }]
    });

    res.status(200).json({ message: 'Attendance updated successfully', attendance: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating attendance' });
  }
};

// Delete Attendance
exports.deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findByPk(id);
    
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    await attendance.destroy();
    res.status(200).json({ message: 'Attendance deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting attendance' });
  }
};
