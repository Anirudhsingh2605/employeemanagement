const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Performance = sequelize.define('Performance', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  goal: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Not Started', 'In Progress', 'Completed', 'On Hold'),
    defaultValue: 'Not Started',
  },
  employee_rating: {
    type: DataTypes.INTEGER, // 1 to 5
    allowNull: true,
  },
  manager_rating: {
    type: DataTypes.INTEGER, // 1 to 5
    allowNull: true,
  },
  feedback: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: 'performances'
});

module.exports = Performance;
