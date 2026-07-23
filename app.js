const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { sequelize } = require('./config/database');
// Import models to ensure they are registered with Sequelize
require('./models'); 

const app = express();

// Middlewares
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Routes
const authRoutes = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const salaryRoutes = require('./routes/salaryRoutes');
const taskRoutes = require('./routes/taskRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const documentRoutes = require('./routes/documentRoutes');
const holidayRoutes = require('./routes/holidayRoutes');
const performanceRoutes = require('./routes/performanceRoutes');
const exitRoutes = require('./routes/exitRoutes');
const reportRoutes = require('./routes/reportRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/exit-process', exitRoutes);
app.use('/api/reports', reportRoutes);

// Basic Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'EMS API is running' });
});

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, 'dist')));

// Catch-all route for SPA fallback
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  } else {
    next();
  }
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Sync database (in production, use migrations)
    await sequelize.sync();
    console.log('Database synced');

    // Auto-seed default roles and admin to handle Render ephemeral disk wipes
    const { Role, User } = require('./models');
    const bcrypt = require('bcrypt');
    
    // Seed roles if they don't exist
    const rolesCount = await Role.count();
    if (rolesCount === 0) {
      const roles = ['Super Admin', 'Admin', 'HR', 'HR Admin', 'Manager', 'Employee', 'Finance', 'Auditor', 'Recruiter'];
      for (const roleName of roles) {
        await Role.create({ name: roleName });
      }
      console.log('Roles seeded.');
    }

    // Seed default Super Admin if no users exist
    const usersCount = await User.count();
    if (usersCount === 0) {
      const superAdminRole = await Role.findOne({ where: { name: 'Super Admin' } });
      if (superAdminRole) {
        const password_hash = await bcrypt.hash('admin123', 10);
        await User.create({
          email: 'admin@yashitpro.com',
          password_hash,
          role: 'Super Admin'
        });
        console.log('Default Super Admin created: admin@yashitpro.com / admin123');
      }
    }
  } catch (error) {
    console.error('Failed to connect to database:', error.message);
  }

  // Start the server even if DB fails, so the frontend UI can be seen
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
