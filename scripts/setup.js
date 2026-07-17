const mysql = require('mysql2/promise');
require('dotenv').config();
const { sequelize, Role } = require('../models');

async function setup() {
  try {
    // Sync Sequelize models
    await sequelize.sync({ force: true }); // force: true drops existing tables for clean setup
    console.log('Database synced');

    // Seed roles
    const roles = ['Super Admin', 'Admin', 'HR', 'Employee'];
    for (const roleName of roles) {
      await Role.create({ name: roleName });
    }
    console.log('Roles seeded.');

    // Create default Super Admin
    const bcrypt = require('bcrypt');
    const { User } = require('../models');
    
    const superAdminRole = await Role.findOne({ where: { name: 'Super Admin' } });
    if (superAdminRole) {
      const password_hash = await bcrypt.hash('admin123', 10);
      await User.create({
        email: 'superadmin@ems.com',
        password_hash,
        role_id: superAdminRole.id
      });
      console.log('Default Super Admin created: superadmin@ems.com / admin123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Setup failed:', error);
    process.exit(1);
  }
}

setup();
