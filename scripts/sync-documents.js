require('dotenv').config();
const { sequelize } = require('../config/database');
const Document = require('../models/Document');

const syncDocs = async () => {
  try {
    console.log('Syncing Document table...');
    await Document.sync({ force: true });
    console.log('Document table synced successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error syncing:', error);
    process.exit(1);
  }
};

syncDocs();
