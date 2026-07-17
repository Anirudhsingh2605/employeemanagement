const { Document, Employee, Notification } = require('../models');
const path = require('path');
const fs = require('fs');

// Get all documents for an employee
exports.getEmployeeDocuments = async (req, res) => {
  try {
    const { id } = req.params;
    const documents = await Document.findAll({
      where: { employee_id: id },
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ message: 'Error fetching documents' });
  }
};

// Upload a new document
exports.uploadDocument = async (req, res) => {
  try {
    const { employee_id, title, category, expiry_date } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    if (!title || !employee_id || !category) {
      return res.status(400).json({ message: 'Title, category, and employee ID are required' });
    }

    const document = await Document.create({
      employee_id,
      title,
      category,
      expiry_date: expiry_date || null,
      status: 'Pending',
      file_url: req.file.path.replace(/\\/g, '/') // Ensure consistent forward slashes for paths
    });

    res.status(201).json({ message: 'Document uploaded successfully', document });
  } catch (error) {
    console.error('Error uploading document:', error);
    res.status(500).json({ message: 'Error uploading document' });
  }
};

// Delete a document
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const document = await Document.findByPk(id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Attempt to delete file from disk
    if (document.file_url) {
      const filePath = path.join(__dirname, '..', document.file_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await document.destroy();
    res.status(200).json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ message: 'Error deleting document' });
  }
};

// --- ADMIN FEATURES ---

// Get all documents across all employees (with Employee details)
exports.getAllDocumentsAdmin = async (req, res) => {
  try {
    const documents = await Document.findAll({
      include: [{
        model: Employee,
        attributes: ['id', 'first_name', 'last_name', 'emp_id']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(documents);
  } catch (error) {
    console.error('Error fetching all documents:', error);
    res.status(500).json({ message: 'Error fetching documents' });
  }
};

// Update Document Status (Approve/Reject)
exports.updateDocumentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const document = await Document.findByPk(id, {
      include: [{ model: Employee, attributes: ['id', 'first_name'] }]
    });

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    document.status = status;
    if (status === 'Rejected') {
      document.rejection_reason = rejection_reason || 'No reason provided';
    } else {
      document.rejection_reason = null;
    }

    await document.save();

    // Send Notification to Employee
    let message = `Your document "${document.title}" has been ${status.toLowerCase()}.`;
    if (status === 'Rejected') {
      message += ` Reason: ${document.rejection_reason}. Please re-upload.`;
    }

    await Notification.create({
      employee_id: document.employee_id,
      message,
      type: 'System'
    });

    res.status(200).json({ message: `Document ${status.toLowerCase()} successfully`, document });
  } catch (error) {
    console.error('Error updating document status:', error);
    res.status(500).json({ message: 'Error updating document status' });
  }
};
