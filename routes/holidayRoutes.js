const express = require('express');
const router = express.Router();
const holidayController = require('../controllers/holidayController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

// All users can view holidays
router.get('/', verifyToken, holidayController.getAllHolidays);

// Only Admins and HR can manage holidays
router.post('/', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), holidayController.createHoliday);
router.put('/:id', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), holidayController.updateHoliday);
router.delete('/:id', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), holidayController.deleteHoliday);

module.exports = router;
