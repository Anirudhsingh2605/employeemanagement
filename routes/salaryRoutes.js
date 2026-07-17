const express = require('express');
const router = express.Router();
const salaryController = require('../controllers/salaryController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

// Get all salaries (Admin/HR)
router.get('/', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), salaryController.getAllSalaries);

// Get salary records for specific employee
router.get('/employee/:employee_id', verifyToken, salaryController.getEmployeeSalaries);

// Add new salary record
router.post('/', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), salaryController.addSalary);

// Update salary record
router.put('/:id', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), salaryController.updateSalary);

// Delete salary record
router.delete('/:id', verifyToken, verifyRole(['Super Admin', 'Admin', 'HR']), salaryController.deleteSalary);

module.exports = router;
