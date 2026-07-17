const { Holiday } = require('../models');

// Get all holidays
exports.getAllHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.findAll({
      order: [['date', 'ASC']]
    });
    res.status(200).json({ success: true, data: holidays });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Create a new holiday
exports.createHoliday = async (req, res) => {
  try {
    const { name, date, type, description } = req.body;
    
    // Check if holiday already exists on date
    const existingHoliday = await Holiday.findOne({ where: { date } });
    if (existingHoliday) {
      return res.status(400).json({ success: false, message: 'A holiday already exists on this date' });
    }

    const holiday = await Holiday.create({ name, date, type, description });
    res.status(201).json({ success: true, data: holiday, message: 'Holiday created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Update a holiday
exports.updateHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, type, description } = req.body;

    const holiday = await Holiday.findByPk(id);
    if (!holiday) {
      return res.status(404).json({ success: false, message: 'Holiday not found' });
    }

    await holiday.update({ name, date, type, description });
    res.status(200).json({ success: true, data: holiday, message: 'Holiday updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// Delete a holiday
exports.deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) {
      return res.status(404).json({ success: false, message: 'Holiday not found' });
    }

    await holiday.destroy();
    res.status(200).json({ success: true, message: 'Holiday deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
