const { Employee, User, Role, Department, sequelize } = require('../models');
const bcrypt = require('bcrypt');

exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.findAll({
      include: [
        { 
          model: User, 
          attributes: ['email'],
          include: [{ model: Role, attributes: ['name'] }]
        },
        { model: Department, attributes: ['name'] }
      ]
    });
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.id, {
      include: [
        { 
          model: User, 
          attributes: ['email'],
          include: [{ model: Role, attributes: ['name'] }]
        },
        { model: Department, attributes: ['name'] }
      ]
    });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employee', error });
  }
};

exports.createEmployee = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { first_name, last_name, email, password, department_id, dob, gender, contact, address } = req.body;
    let photo_url = null;
    if (req.file) {
      photo_url = req.file.path;
    }

    // Check if email already exists
    if (email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Employee already exists with this email id' });
      }
    }

    // Check if contact already exists
    if (contact) {
      const existingContact = await Employee.findOne({ where: { contact } });
      if (existingContact) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Employee already exists with this contact number' });
      }
    }

    // Find Role
    const roleName = req.body.role_name || 'Employee';
    const employeeRole = await Role.findOne({ where: { name: roleName } });
    if (!employeeRole) {
      throw new Error(`Role ${roleName} not found in DB`);
    }

    // Create User account with provided password (or default if missing)
    const password_hash = await bcrypt.hash(password || 'welcome123', 10);
    const user = await User.create({
      email,
      password_hash,
      role_id: employeeRole.id
    }, { transaction });

    // Create Employee Profile
    const employee = await Employee.create({
      user_id: user.id,
      department_id: department_id || null,
      first_name,
      last_name,
      dob,
      gender,
      contact,
      address,
      photo_url,
      total_leaves: req.body.total_leaves || 12,
      bank_name: req.body.bank_name || null,
      bank_account: req.body.bank_account || null,
      pan_number: req.body.pan_number || null,
      uan_no: req.body.uan_no || null
    }, { transaction });

    await transaction.commit();
    res.status(201).json({ message: 'Employee created successfully', employee });
  } catch (error) {
    await transaction.rollback();
    console.error('Error in createEmployee:', error);
    res.status(500).json({ message: 'Error creating employee', error: error.message || error });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const { first_name, last_name, department_id, dob, gender, contact, address, password, bank_name, bank_account, pan_number, uan_no } = req.body;
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Check if contact already exists for another employee
    if (contact && contact !== employee.contact) {
      const { Op } = require('sequelize');
      const existingContact = await Employee.findOne({ 
        where: { contact, id: { [Op.ne]: employee.id } } 
      });
      if (existingContact) {
        return res.status(400).json({ message: 'Employee already exists with this contact number' });
      }
    }

    if (req.file) {
      employee.photo_url = req.file.path;
    }

    employee.first_name = first_name || employee.first_name;
    employee.last_name = last_name || employee.last_name;
    employee.department_id = department_id || employee.department_id;
    employee.dob = dob || employee.dob;
    employee.gender = gender || employee.gender;
    employee.contact = contact || employee.contact;
    employee.address = address || employee.address;
    
    if (bank_name !== undefined) employee.bank_name = bank_name;
    if (bank_account !== undefined) employee.bank_account = bank_account;
    if (pan_number !== undefined) employee.pan_number = pan_number;
    if (uan_no !== undefined) employee.uan_no = uan_no;

    if (req.body.total_leaves !== undefined) {
      employee.total_leaves = req.body.total_leaves;
    }

    await employee.save();

    if (password && password.trim() !== '') {
      const user = await User.findByPk(employee.user_id);
      if (user) {
        user.password_hash = await bcrypt.hash(password, 10);
        await user.save();
      }
    }

    if (req.body.role_name) {
      const user = await User.findByPk(employee.user_id);
      if (user) {
        const newRole = await Role.findOne({ where: { name: req.body.role_name } });
        if (newRole) {
          user.role_id = newRole.id;
          await user.save();
        }
      }
    }
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Error updating employee', error });
  }
};

exports.deleteEmployee = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const userId = employee.user_id;

    // Manually delete related records to prevent orphans in SQLite
    const { Attendance, Leave, Salary } = require('../models');
    await Attendance.destroy({ where: { employee_id: employee.id }, transaction });
    await Leave.destroy({ where: { employee_id: employee.id }, transaction });
    await Salary.destroy({ where: { employee_id: employee.id }, transaction });

    // Delete Employee and associated User
    await employee.destroy({ transaction });
    await User.destroy({ where: { id: userId }, transaction });

    await transaction.commit();
    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Error deleting employee', error });
  }
};
