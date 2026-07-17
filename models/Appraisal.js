const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Appraisal = sequelize.define('Appraisal', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  cycle_name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Completed', 'Draft'),
    defaultValue: 'Draft',
  }
}, {
  timestamps: true,
  tableName: 'appraisals'
});

module.exports = Appraisal;
