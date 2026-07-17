const { Employee, Department, Leave, Attendance, Task } = require('../models');
const { Op } = require('sequelize');

exports.getAdminDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.count();
    const totalDepartments = await Department.count();
    
    const pendingLeaves = await Leave.count({
      where: { status: 'Pending' }
    });

    const today = new Date().toISOString().split('T')[0];
    const presentToday = await Attendance.count({
      where: { 
        date: today,
        status: { [Op.in]: ['Present', 'Half Day', 'Late'] }
      }
    });

    res.status(200).json({
      totalEmployees,
      totalDepartments,
      pendingLeaves,
      presentToday
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
};

exports.getEmployeeDashboardStats = async (req, res) => {
  try {
    const employeeId = req.user.employee_id;
    if (!employeeId) {
      return res.status(403).json({ message: 'User is not an employee' });
    }
    
    // Total Leaves Status
    const pendingLeaves = await Leave.count({ where: { employee_id: employeeId, status: 'Pending' } });
    const approvedLeaves = await Leave.count({ where: { employee_id: employeeId, status: 'Approved' } });
    
    // Tasks Stats
    const totalTasks = await Task.count({ where: { employee_id: employeeId } });
    const completedTasks = await Task.count({ where: { employee_id: employeeId, status: 'done' } });
    const pendingTasks = await Task.count({ where: { employee_id: employeeId, status: { [Op.ne]: 'done' } } });

    // Attendance (Current Month)
    const date = new Date();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];
    
    const presentDays = await Attendance.count({
      where: {
        employee_id: employeeId,
        date: { [Op.between]: [firstDay, lastDay] },
        status: { [Op.in]: ['Present', 'Half Day', 'Late'] }
      }
    });

    res.status(200).json({
      pendingLeaves,
      approvedLeaves,
      totalTasks,
      completedTasks,
      pendingTasks,
      presentDays
    });
  } catch (error) {
    console.error('Error fetching employee dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching employee dashboard stats' });
  }
};
