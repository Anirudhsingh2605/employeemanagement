const { Employee, Attendance, Leave, ExitProcess, Department, User, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getDashboardMetrics = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Total Employees
    const totalEmployees = await Employee.count();
    
    // 2. Attendance Today
    const presentToday = await Attendance.count({
      where: {
        date: {
          [Op.gte]: today
        },
        status: {
          [Op.in]: ['Present', 'Half Day']
        }
      }
    });

    const absentToday = await Attendance.count({
      where: {
        date: {
          [Op.gte]: today
        },
        status: 'Absent'
      }
    });

    // 3. Pending Leaves
    const pendingLeaves = await Leave.count({
      where: { status: 'Pending' }
    });

    // 4. Leave Status Distribution
    const approvedLeaves = await Leave.count({ where: { status: 'Approved' } });
    const rejectedLeaves = await Leave.count({ where: { status: 'Rejected' } });

    // 5. Exit Processes
    const activeExits = await ExitProcess.count({
      where: { status: 'Pending' } // using pending as active
    });

    // 6. Department Distribution
    const departments = await Department.findAll({
      attributes: ['id', 'name'],
      include: [{
        model: Employee,
        attributes: ['id']
      }]
    });

    const departmentData = departments.map(dept => ({
      name: dept.name,
      count: dept.Employees ? dept.Employees.length : 0
    })).filter(dept => dept.count > 0);

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        attendance: {
          present: presentToday,
          absent: absentToday,
          unmarked: Math.max(0, totalEmployees - (presentToday + absentToday))
        },
        leaves: {
          pending: pendingLeaves,
          approved: approvedLeaves,
          rejected: rejectedLeaves
        },
        exitProcesses: activeExits,
        departments: departmentData
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
