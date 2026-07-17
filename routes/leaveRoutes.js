const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/', leaveController.applyLeave);
router.get('/', leaveController.getAllLeaves);
router.get('/employee/:id', leaveController.getEmployeeLeaves);
router.put('/:id', leaveController.updateLeaveStatus);
router.delete('/:id', leaveController.deleteLeave);

module.exports = router;
