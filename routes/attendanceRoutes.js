const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Employee']), attendanceController.markAttendance);
router.get('/', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Auditor']), attendanceController.getAllAttendance);
router.get('/employee/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin', 'Employee', 'Auditor']), attendanceController.getEmployeeAttendance);
router.put('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin']), attendanceController.updateAttendance);
router.delete('/:id', verifyRole(['Super Admin', 'Admin', 'HR Admin']), attendanceController.deleteAttendance);

module.exports = router;
