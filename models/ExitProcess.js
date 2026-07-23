const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ExitProcess = sequelize.define('ExitProcess', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  resignation_date: {
    type: DataTypes.DATEONLY,
    allowNull: true // changed to true because of termination etc
  },
  last_working_day: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  exit_type: {
    type: DataTypes.ENUM('Resignation', 'Termination', 'Absconding', 'Retirement', 'Other'),
    defaultValue: 'Resignation'
  },
  notice_period_served: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  fnf_status: {
    type: DataTypes.ENUM('Pending', 'Processing', 'Cleared'),
    defaultValue: 'Pending'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  clearance_it: {
    type: DataTypes.ENUM('Pending', 'Cleared'),
    defaultValue: 'Pending'
  },
  clearance_finance: {
    type: DataTypes.ENUM('Pending', 'Cleared'),
    defaultValue: 'Pending'
  },
  clearance_hr: {
    type: DataTypes.ENUM('Pending', 'Cleared'),
    defaultValue: 'Pending'
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Completed'),
    defaultValue: 'Pending'
  }
}, {
  tableName: 'exit_processes',
  timestamps: true
});

module.exports = ExitProcess;
