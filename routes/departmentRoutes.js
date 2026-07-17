const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

// Protect all department routes, only Admin/HR can modify
router.use(verifyToken);

router.get('/', departmentController.getAllDepartments);
router.get('/:id', departmentController.getDepartmentById);
router.post('/', verifyRole(['Super Admin', 'Admin', 'HR']), departmentController.createDepartment);
router.put('/:id', verifyRole(['Super Admin', 'Admin', 'HR']), departmentController.updateDepartment);
router.delete('/:id', verifyRole(['Super Admin', 'Admin']), departmentController.deleteDepartment);

module.exports = router;
