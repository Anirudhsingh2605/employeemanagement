const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Holiday = sequelize.define('Holiday', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    unique: true, // Assuming one holiday per date for simplicity, can remove if multiple
  },
  type: {
    type: DataTypes.ENUM('Public', 'Restricted', 'Company'),
    defaultValue: 'Public',
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: 'holidays'
});

module.exports = Holiday;
