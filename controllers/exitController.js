const { ExitProcess, Employee } = require('../models');

exports.getAllExitProcesses = async (req, res) => {
  try {
    const processes = await ExitProcess.findAll({
      include: [{ model: Employee, attributes: ['first_name', 'last_name', 'emp_id'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({ success: true, data: processes });
  } catch (error) {
    console.error('Error fetching exit processes:', error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.createExitProcess = async (req, res) => {
  try {
    const { employee_id, resignation_date, last_working_day, reason, exit_type, notice_period_served, fnf_status } = req.body;
    
    // Check if one already exists
    const existing = await ExitProcess.findOne({ where: { employee_id } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Exit process already initiated for this employee' });
    }

    const process = await ExitProcess.create({
      employee_id,
      resignation_date,
      last_working_day,
      reason,
      exit_type,
      notice_period_served,
      fnf_status
    });
    res.status(201).json({ success: true, data: process, message: 'Exit process initiated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.updateExitProcess = async (req, res) => {
  try {
    const { id } = req.params;
    const { clearance_it, clearance_finance, clearance_hr, status, last_working_day, exit_type, notice_period_served, fnf_status, reason } = req.body;

    const process = await ExitProcess.findByPk(id);
    if (!process) {
      return res.status(404).json({ success: false, message: 'Exit process not found' });
    }

    await process.update({ clearance_it, clearance_finance, clearance_hr, status, last_working_day, exit_type, notice_period_served, fnf_status, reason });
    res.status(200).json({ success: true, data: process, message: 'Exit process updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.deleteExitProcess = async (req, res) => {
  try {
    const { id } = req.params;
    const process = await ExitProcess.findByPk(id);
    
    if (!process) {
      return res.status(404).json({ success: false, message: 'Exit process not found' });
    }

    await process.destroy();
    res.status(200).json({ success: true, message: 'Exit process deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
