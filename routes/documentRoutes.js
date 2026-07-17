const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { verifyToken } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.use(verifyToken);

// Get documents for an employee
router.get('/employee/:id', documentController.getEmployeeDocuments);

// Upload a new document
router.post('/upload', upload.single('file'), documentController.uploadDocument);

// Delete a document
router.delete('/:id', documentController.deleteDocument);

// --- ADMIN ROUTES ---
router.get('/admin/all', documentController.getAllDocumentsAdmin);
router.put('/:id/status', documentController.updateDocumentStatus);

module.exports = router;
