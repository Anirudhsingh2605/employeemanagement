const { sequelize } = require('../config/database');
const Role = require('./Role');
const User = require('./User');
const Department = require('./Department');
const Employee = require('./Employee');
const Attendance = require('./Attendance');
const Leave = require('./Leave');
const Salary = require('./Salary');
const Task = require('./Task');
const Notification = require('./Notification');
const Document = require('./Document');
const Holiday = require('./Holiday');
const Performance = require('./Performance');
const Appraisal = require('./Appraisal');

const ExitProcess = require('./ExitProcess');

// Define Relationships

// Role - User
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

// User - Employee
User.hasOne(Employee, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Employee.belongsTo(User, { foreignKey: 'user_id' });

// Department - Employee (One to Many)
Department.hasMany(Employee, { foreignKey: 'department_id', onDelete: 'SET NULL' });
Employee.belongsTo(Department, { foreignKey: 'department_id' });

// Employee - Attendance (One to Many)
Employee.hasMany(Attendance, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Attendance.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Leave (One to Many)
Employee.hasMany(Leave, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Leave.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Salary (One to Many)
Employee.hasMany(Salary, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Salary.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Task (One to Many)
Employee.hasMany(Task, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Task.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Notification (One to Many)
Employee.hasMany(Notification, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Notification.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Document (One to Many)
Employee.hasMany(Document, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Document.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - Performance (One to Many)
Employee.hasMany(Performance, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Performance.belongsTo(Employee, { foreignKey: 'employee_id' });

// Employee - ExitProcess (One to One/Many)
Employee.hasMany(ExitProcess, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
ExitProcess.belongsTo(Employee, { foreignKey: 'employee_id' });

module.exports = {
  sequelize,
  Role,
  User,
  Department,
  Employee,
  Attendance,
  Leave,
  Salary,
  Task,
  Notification,
  Document,
  Holiday,
  Performance,
  Appraisal,
  ExitProcess
};
