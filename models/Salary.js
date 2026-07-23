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
  working_days: { type: DataTypes.INTEGER, defaultValue: 0 },
  lop_days: { type: DataTypes.INTEGER, defaultValue: 0 },
  
  // Earnings
  hra: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  bonus: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  pf_earnings: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  flexible_benefit: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  professional_tax_earnings: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  additional_benefits: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  
  // Miscellaneous
  mobile: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  weekend_allowance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  incentive: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  reimbursement: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  
  // Deductions
  income_tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  lop_deduction: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  pf_deduction: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  professional_tax_deduction: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },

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
