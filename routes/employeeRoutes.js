const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Protect all routes
router.use(verifyToken);

router.get('/', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Recruiter', 'Auditor', 'Manager', 'Finance']), employeeController.getAllEmployees);
router.get('/:id', employeeController.getEmployeeById);
router.post('/', verifyRole(['Super Admin', 'Admin', 'HR Admin']), upload.single('photo'), employeeController.createEmployee);
router.put('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Employee']), upload.single('photo'), employeeController.updateEmployee);
router.delete('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin']), employeeController.deleteEmployee);

module.exports = router;
