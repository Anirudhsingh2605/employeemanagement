require('dotenv').config();
const { sequelize } = require('../config/database');
const Task = require('../models/Task');

const syncTasks = async () => {
  try {
    console.log('Syncing Task table...');
    await Task.sync({ force: true });
    console.log('Task table synced successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error syncing:', error);
    process.exit(1);
  }
};

syncTasks();
