const { Salary, Employee, Department, Notification } = require('../models');

// Add new salary record
exports.addSalary = async (req, res) => {
  try {
    const { employee_id, month, basic_salary, allowance, deductions, status, payment_date } = req.body;
    
    // Calculate net salary
    const net_salary = parseFloat(basic_salary) + parseFloat(allowance || 0) - parseFloat(deductions || 0);

    const salary = await Salary.create({
      employee_id,
      month,
      basic_salary,
      allowance: allowance || 0,
      deductions: deductions || 0,
      net_salary,
      status: status || 'Pending',
      payment_date
    });

    await Notification.create({
      employee_id,
      message: `Your salary for ${month} has been processed.`,
      type: 'Salary'
    });

    res.status(201).json({ message: 'Salary record added successfully', salary });
  } catch (error) {
    console.error('Add Salary Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get all salary records (Admin/HR)
exports.getAllSalaries = async (req, res) => {
  try {
    const salaries = await Salary.findAll({
      include: [
        {
          model: Employee,
          include: [Department]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(salaries);
  } catch (error) {
    console.error('Get Salaries Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get salary records for specific employee
exports.getEmployeeSalaries = async (req, res) => {
  try {
    const { employee_id } = req.params;
    const salaries = await Salary.findAll({
      where: { employee_id },
      order: [['createdAt', 'DESC']]
    });
    res.json(salaries);
  } catch (error) {
    console.error('Get Employee Salaries Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update salary record
exports.updateSalary = async (req, res) => {
  try {
    const { id } = req.params;
    const { basic_salary, allowance, deductions, status, payment_date } = req.body;

    const salary = await Salary.findByPk(id);
    if (!salary) return res.status(404).json({ message: 'Salary record not found' });

    let net_salary = salary.net_salary;
    if (basic_salary !== undefined || allowance !== undefined || deductions !== undefined) {
      const b = basic_salary !== undefined ? parseFloat(basic_salary) : parseFloat(salary.basic_salary);
      const a = allowance !== undefined ? parseFloat(allowance) : parseFloat(salary.allowance);
      const d = deductions !== undefined ? parseFloat(deductions) : parseFloat(salary.deductions);
      net_salary = b + a - d;
    }

    await salary.update({
      basic_salary: basic_salary !== undefined ? basic_salary : salary.basic_salary,
      allowance: allowance !== undefined ? allowance : salary.allowance,
      deductions: deductions !== undefined ? deductions : salary.deductions,
      net_salary,
      status: status || salary.status,
      payment_date: payment_date !== undefined ? payment_date : salary.payment_date
    });

    res.json({ message: 'Salary record updated successfully', salary });
  } catch (error) {
    console.error('Update Salary Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete salary record
exports.deleteSalary = async (req, res) => {
  try {
    const { id } = req.params;
    const salary = await Salary.findByPk(id);
    
    if (!salary) return res.status(404).json({ message: 'Salary record not found' });
    
    await salary.destroy();
    res.json({ message: 'Salary record deleted successfully' });
  } catch (error) {
    console.error('Delete Salary Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
