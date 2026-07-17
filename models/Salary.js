const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Salary = sequelize.define('Salary', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  month: {
    type: DataTypes.STRING, // e.g. "January 2026"
    allowNull: false,
  },
  basic_salary: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  allowance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  deductions: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  net_salary: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Paid', 'Pending'),
    defaultValue: 'Pending',
  },
  payment_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: 'salaries'
});

module.exports = Salary;
