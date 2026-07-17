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
    await sequelize.sync({ alter: false });
    console.log('Database synced');
  } catch (error) {
    console.error('Failed to connect to database. Please check your MySQL credentials in .env file:', error.message);
  }

  // Start the server even if DB fails, so the frontend UI can be seen
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
