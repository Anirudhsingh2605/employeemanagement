const { Performance, Employee } = require('../models');

exports.getMyPerformance = async (req, res) => {
  try {
    const performances = await Performance.findAll({
      where: { employee_id: req.user.employee_id }
    });
    res.status(200).json({ success: true, data: performances });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.getAllPerformance = async (req, res) => {
  try {
    const performances = await Performance.findAll({
      include: [{ model: Employee, attributes: ['first_name', 'last_name', 'email'] }]
    });
    res.status(200).json({ success: true, data: performances });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.createPerformance = async (req, res) => {
  try {
    const { goal, description, status, employee_id } = req.body;
    const targetEmployeeId = (req.user.role === 'Employee') ? req.user.employee_id : (employee_id || req.user.employee_id);
    
    if (!targetEmployeeId) {
      return res.status(400).json({ success: false, message: 'Employee ID is required' });
    }

    const performance = await Performance.create({
      goal,
      description,
      status,
      employee_id: targetEmployeeId
    });
    res.status(201).json({ success: true, data: performance, message: 'Goal created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.updatePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, employee_rating, manager_rating, feedback } = req.body;

    const performance = await Performance.findByPk(id);
    if (!performance) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    await performance.update({ status, employee_rating, manager_rating, feedback });
    res.status(200).json({ success: true, data: performance, message: 'Goal updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
