const express = require('express');
const router = express.Router();
const exitController = require('../controllers/exitController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, verifyRole(['Super Admin', 'HR Admin']), exitController.getAllExitProcesses);
router.post('/', verifyToken, verifyRole(['Super Admin', 'HR Admin']), exitController.createExitProcess);
router.put('/:id', verifyToken, verifyRole(['Super Admin', 'HR Admin']), exitController.updateExitProcess);
router.delete('/:id', verifyToken, verifyRole(['Super Admin', 'HR Admin']), exitController.deleteExitProcess);

module.exports = router;
