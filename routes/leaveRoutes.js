const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Employee', 'Manager']), leaveController.applyLeave);
router.get('/', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Manager', 'Auditor']), leaveController.getAllLeaves);
router.get('/employee/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Manager', 'Employee', 'Auditor']), leaveController.getEmployeeLeaves);
router.put('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Manager']), leaveController.updateLeaveStatus);
router.delete('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin']), leaveController.deleteLeave);

module.exports = router;
