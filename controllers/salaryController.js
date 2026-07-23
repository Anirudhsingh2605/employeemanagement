const { Salary, Employee, Department, Notification } = require('../models');

// Add new salary record
exports.addSalary = async (req, res) => {
  try {
    const { 
      employee_id, month, basic_salary, 
      working_days, lop_days, hra, bonus, pf_earnings, flexible_benefit, professional_tax_earnings, additional_benefits,
      mobile, weekend_allowance, incentive, reimbursement,
      income_tax, lop_deduction, pf_deduction, professional_tax_deduction,
      status, payment_date 
    } = req.body;
    
    // Parse all earnings
    const basic = parseFloat(basic_salary || 0);
    const earn_hra = parseFloat(hra || 0);
    const earn_bonus = parseFloat(bonus || 0);
    const earn_pf = parseFloat(pf_earnings || 0);
    const earn_flex = parseFloat(flexible_benefit || 0);
    const earn_pt = parseFloat(professional_tax_earnings || 0);
    const earn_add = parseFloat(additional_benefits || 0);
    
    // Parse all misc
    const misc_mob = parseFloat(mobile || 0);
    const misc_weekend = parseFloat(weekend_allowance || 0);
    const misc_inc = parseFloat(incentive || 0);
    const misc_reimb = parseFloat(reimbursement || 0);
    
    // Parse all deductions
    const ded_it = parseFloat(income_tax || 0);
    const ded_lop = parseFloat(lop_deduction || 0);
    const ded_pf = parseFloat(pf_deduction || 0);
    const ded_pt = parseFloat(professional_tax_deduction || 0);

    const total_earnings = basic + earn_hra + earn_bonus + earn_pf + earn_flex + earn_pt + earn_add;
    const total_misc = misc_mob + misc_weekend + misc_inc + misc_reimb;
    const total_deductions = ded_it + ded_lop + ded_pf + ded_pt;

    const net_salary = total_earnings + total_misc - total_deductions;

    // We store the sum of (earn_hra+...) as allowance and sum of ded_* as deductions for backward compatibility if needed,
    // but we also store the individual fields.
    const allowance = earn_hra + earn_bonus + earn_pf + earn_flex + earn_pt + earn_add + total_misc;

    const salary = await Salary.create({
      employee_id, month, basic_salary: basic,
      working_days: parseInt(working_days || 0),
      lop_days: parseInt(lop_days || 0),
      hra: earn_hra, bonus: earn_bonus, pf_earnings: earn_pf, flexible_benefit: earn_flex, professional_tax_earnings: earn_pt, additional_benefits: earn_add,
      mobile: misc_mob, weekend_allowance: misc_weekend, incentive: misc_inc, reimbursement: misc_reimb,
      income_tax: ded_it, lop_deduction: ded_lop, pf_deduction: ded_pf, professional_tax_deduction: ded_pt,
      allowance,
      deductions: total_deductions,
      net_salary,
      status: status || 'Pending',
      payment_date: payment_date || null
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

    // Security check: Employee can only fetch their own records
    if (req.user.role === 'Employee' && parseInt(employee_id) !== req.user.employee_id) {
      return res.status(403).json({ message: 'Forbidden: Cannot access other employee records.' });
    }

    const salaries = await Salary.findAll({
      where: { employee_id },
      include: [
        {
          model: require('../models').Employee,
          include: [
            require('../models').Department,
            {
              model: require('../models').User,
              include: [require('../models').Role]
            }
          ]
        }
      ],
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
    const { 
      basic_salary, working_days, lop_days, hra, bonus, pf_earnings, flexible_benefit, professional_tax_earnings, additional_benefits,
      mobile, weekend_allowance, incentive, reimbursement,
      income_tax, lop_deduction, pf_deduction, professional_tax_deduction,
      status, payment_date 
    } = req.body;

    const salary = await Salary.findByPk(id);
    if (!salary) return res.status(404).json({ message: 'Salary record not found' });

    // Parse all earnings
    const basic = basic_salary !== undefined ? parseFloat(basic_salary || 0) : parseFloat(salary.basic_salary);
    const earn_hra = hra !== undefined ? parseFloat(hra || 0) : parseFloat(salary.hra);
    const earn_bonus = bonus !== undefined ? parseFloat(bonus || 0) : parseFloat(salary.bonus);
    const earn_pf = pf_earnings !== undefined ? parseFloat(pf_earnings || 0) : parseFloat(salary.pf_earnings);
    const earn_flex = flexible_benefit !== undefined ? parseFloat(flexible_benefit || 0) : parseFloat(salary.flexible_benefit);
    const earn_pt = professional_tax_earnings !== undefined ? parseFloat(professional_tax_earnings || 0) : parseFloat(salary.professional_tax_earnings);
    const earn_add = additional_benefits !== undefined ? parseFloat(additional_benefits || 0) : parseFloat(salary.additional_benefits);
    
    // Parse all misc
    const misc_mob = mobile !== undefined ? parseFloat(mobile || 0) : parseFloat(salary.mobile);
    const misc_weekend = weekend_allowance !== undefined ? parseFloat(weekend_allowance || 0) : parseFloat(salary.weekend_allowance);
    const misc_inc = incentive !== undefined ? parseFloat(incentive || 0) : parseFloat(salary.incentive);
    const misc_reimb = reimbursement !== undefined ? parseFloat(reimbursement || 0) : parseFloat(salary.reimbursement);
    
    // Parse all deductions
    const ded_it = income_tax !== undefined ? parseFloat(income_tax || 0) : parseFloat(salary.income_tax);
    const ded_lop = lop_deduction !== undefined ? parseFloat(lop_deduction || 0) : parseFloat(salary.lop_deduction);
    const ded_pf = pf_deduction !== undefined ? parseFloat(pf_deduction || 0) : parseFloat(salary.pf_deduction);
    const ded_pt = professional_tax_deduction !== undefined ? parseFloat(professional_tax_deduction || 0) : parseFloat(salary.professional_tax_deduction);

    const total_earnings = basic + earn_hra + earn_bonus + earn_pf + earn_flex + earn_pt + earn_add;
    const total_misc = misc_mob + misc_weekend + misc_inc + misc_reimb;
    const total_deductions = ded_it + ded_lop + ded_pf + ded_pt;

    const net_salary = total_earnings + total_misc - total_deductions;
    const allowance = earn_hra + earn_bonus + earn_pf + earn_flex + earn_pt + earn_add + total_misc;

    await salary.update({
      basic_salary: basic,
      working_days: working_days !== undefined ? parseInt(working_days || 0) : salary.working_days,
      lop_days: lop_days !== undefined ? parseInt(lop_days || 0) : salary.lop_days,
      hra: earn_hra, bonus: earn_bonus, pf_earnings: earn_pf, flexible_benefit: earn_flex, professional_tax_earnings: earn_pt, additional_benefits: earn_add,
      mobile: misc_mob, weekend_allowance: misc_weekend, incentive: misc_inc, reimbursement: misc_reimb,
      income_tax: ded_it, lop_deduction: ded_lop, pf_deduction: ded_pf, professional_tax_deduction: ded_pt,
      allowance,
      deductions: total_deductions,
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
