const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './ems_db.sqlite',
  logging: false, // Set to console.log to see SQL queries
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    // Enable SQLite foreign key constraints so that ON DELETE CASCADE works
    await sequelize.query('PRAGMA foreign_keys = ON');
    console.log('SQLite Database Connected successfully. Foreign keys enforced.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
