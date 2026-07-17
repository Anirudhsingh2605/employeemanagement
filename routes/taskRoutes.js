const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);

// Admin Routes
router.get('/', verifyRole(['Super Admin', 'Admin', 'HR']), taskController.getAllTasks);
router.post('/', verifyRole(['Super Admin', 'Admin', 'HR']), taskController.createTask);
router.delete('/:id', verifyRole(['Super Admin', 'Admin', 'HR']), taskController.deleteTask);

// Employee/Shared Routes
router.get('/employee/:id', taskController.getEmployeeTasks);
router.put('/:id', taskController.updateTask); // Both Admin (update details) and Employee (update status) can update

// Attachment Upload Route
const upload = require('../middlewares/uploadMiddleware');
router.put('/:id/upload', verifyRole(['Super Admin', 'Admin', 'HR', 'Employee']), upload.single('file'), taskController.uploadAttachment);

module.exports = router;
