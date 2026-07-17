require('dotenv').config();
const { sequelize } = require('../config/database');

const alterSync = async () => {
  try {
    console.log('Adding total_leaves column to employees table...');
    await sequelize.query('ALTER TABLE employees ADD COLUMN total_leaves INTEGER NOT NULL DEFAULT 12;');
    console.log('Column added successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error adding column:', error);
    process.exit(1);
  }
};

alterSync();
