import React, { useEffect, useState, useMemo } from 'react';
import { Container, Card, Button, Form, Alert, Spinner, Row, Col, Modal, Tabs, Tab, Badge, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { FaFileAlt, FaUpload, FaTrash, FaDownload, FaFilePdf, FaFileWord, FaFileImage, FaCheckCircle, FaTimesCircle, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import { fetchDocuments, uploadDocument, deleteDocument, clearDocumentMessages } from '../redux/slices/documentSlice';

const STANDARD_DOCUMENTS = {
  Personal: ['Aadhaar Card', 'PAN Card', 'Passport', 'Driving License', 'Voter ID', 'Passport Size Photo', 'Signature'],
  Educational: ['10th Marksheet', '12th Marksheet', 'Graduation Degree', 'Post Graduation Degree', 'Certificates'],
  Professional: ['Resume/CV', 'Experience Letter', 'Relieving Letter', 'Offer Letter', 'Salary Slips', 'Internship Certificate'],
  Company: ['Offer Letter', 'Appointment Letter', 'Joining Letter', 'NDA', 'Employment Agreement', 'Promotion Letter', 'Warning Letter', 'Appreciation Letter', 'Experience Letter', 'Relieving Letter'],
  Payroll: ['Salary Slip', 'Form 16', 'Tax Documents', 'PF Statement', 'ESI Documents'],
  Compliance: ['Background Verification Report', 'Police Verification', 'Medical Certificate', 'Identity Verification']
};

const Documents = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { documents, loading, error, successMessage } = useSelector(state => state.document);

  const [activeTab, setActiveTab] = useState('Personal');
  const [showModal, setShowModal] = useState(false);
  const [uploadData, setUploadData] = useState({ title: '', category: 'Personal', expiry_date: '', file: null });

  useEffect(() => {
    if (user.role === 'Employee') {
      const empId = user.employeeDetails?.id || user.id;
      dispatch(fetchDocuments(empId));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (successMessage || error) {
      setTimeout(() => dispatch(clearDocumentMessages()), 3000);
      if (successMessage) {
        setShowModal(false);
        setUploadData({ title: '', category: activeTab, expiry_date: '', file: null });
      }
    }
  }, [successMessage, error, dispatch, activeTab]);

  const handleUpload = (e) => {
    e.preventDefault();
    if (!uploadData.title || !uploadData.file || !uploadData.category) return;

    const empId = user.employeeDetails?.id || user.id;
    const formData = new FormData();
    formData.append('employee_id', empId);
    formData.append('title', uploadData.title);
    formData.append('category', uploadData.category);
    if (uploadData.expiry_date) formData.append('expiry_date', uploadData.expiry_date);
    formData.append('file', uploadData.file);

    dispatch(uploadDocument(formData));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      dispatch(deleteDocument(id));
    }
  };

  const getFileIcon = (url) => {
    if (!url) return <FaFileAlt className="text-secondary fs-1" />;
    const ext = url.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return <FaFilePdf className="text-danger fs-1" />;
    if (['doc', 'docx'].includes(ext)) return <FaFileWord className="text-primary fs-1" />;
    if (['jpg', 'jpeg', 'png'].includes(ext)) return <FaFileImage className="text-success fs-1" />;
    return <FaFileAlt className="text-secondary fs-1" />;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status, reason) => {
    switch(status) {
      case 'Approved': return <Badge bg="success"><FaCheckCircle className="me-1"/> Approved</Badge>;
      case 'Rejected': 
        return (
          <OverlayTrigger overlay={<Tooltip>{reason || 'Rejected by Admin'}</Tooltip>}>
            <Badge bg="danger" style={{cursor: 'help'}}><FaTimesCircle className="me-1"/> Rejected</Badge>
          </OverlayTrigger>
        );
      default: return <Badge bg="warning" text="dark"><FaClock className="me-1"/> Pending</Badge>;
    }
  };

  const filteredDocs = useMemo(() => documents.filter(d => d.category === activeTab), [documents, activeTab]);
  
  const uploadedTitles = useMemo(() => filteredDocs.map(d => d.title.toLowerCase()), [filteredDocs]);
  
  const missingDocs = useMemo(() => {
    return STANDARD_DOCUMENTS[activeTab].filter(stdTitle => 
      !uploadedTitles.some(uploaded => uploaded.includes(stdTitle.toLowerCase()) || stdTitle.toLowerCase().includes(uploaded))
    );
  }, [activeTab, uploadedTitles]);

  return (
    <Container fluid className="py-4 max-w-6xl mx-auto">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div className="d-flex align-items-center">
          <FaFileAlt className="text-primary fs-3 me-3 mb-1" />
          <h2 className="text-primary fw-bold mb-0">My Documents</h2>
        </div>
      </div>

      {error && <Alert variant="danger" className="rounded-3 shadow-sm">{error}</Alert>}
      {successMessage && <Alert variant="success" className="rounded-3 shadow-sm">{successMessage}</Alert>}

      <Card className="border-0 shadow-sm rounded-4 mb-4">
        <Card.Body className="p-0">
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="border-bottom-0 custom-tabs px-3 pt-3"
          >
            {Object.keys(STANDARD_DOCUMENTS).map(category => (
              <Tab eventKey={category} title={category} key={category} />
            ))}
          </Tabs>
        </Card.Body>
      </Card>

      <Row>
        <Col lg={8}>
          <h4 className="fw-bold mb-3 text-dark">Uploaded {activeTab} Documents</h4>
          {loading && filteredDocs.length === 0 ? (
            <div className="text-center p-5 bg-white rounded-4 shadow-sm">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : filteredDocs.length === 0 ? (
            <Card className="border-0 shadow-sm text-center p-5 bg-white rounded-4">
              <FaFileAlt size={48} className="text-muted mb-3 mx-auto opacity-25" />
              <h5 className="text-muted fw-bold">No Documents Found</h5>
              <p className="text-muted mb-0">You haven't uploaded any {activeTab.toLowerCase()} documents.</p>
            </Card>
          ) : (
            <Row className="g-3">
              {filteredDocs.map(doc => (
                <Col md={6} key={doc.id}>
                  <Card className={`h-100 border-0 shadow-sm rounded-4 document-card ${doc.status === 'Rejected' ? 'border-danger border-start border-4' : ''}`}>
                    <Card.Body className="p-3">
                      <div className="d-flex align-items-start">
                        <div className="me-3 p-2 bg-light rounded-3">
                          {getFileIcon(doc.file_url)}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="fw-bold text-dark mb-1">{doc.title}</h6>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            {getStatusBadge(doc.status, doc.rejection_reason)}
                            <small className="text-muted" style={{fontSize: '0.75rem'}}>{formatDateTime(doc.createdAt)}</small>
                          </div>
                          {doc.expiry_date && (
                            <small className={`d-block mb-2 fw-medium ${new Date(doc.expiry_date) < new Date() ? 'text-danger' : 'text-warning'}`}>
                              <FaExclamationTriangle className="me-1"/> 
                              {new Date(doc.expiry_date) < new Date() ? 'Expired on: ' : 'Expires: '} 
                              {formatDateTime(doc.expiry_date)}
                            </small>
                          )}
                          {doc.status === 'Rejected' && (
                            <p className="text-danger small mb-2 bg-danger bg-opacity-10 p-2 rounded"><strong>Reason:</strong> {doc.rejection_reason}</p>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 d-flex w-100 gap-2 pt-2 border-top">
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="flex-grow-1 text-primary fw-medium"
                          href={`http://localhost:5000/${doc.file_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FaDownload className="me-1" /> View
                        </Button>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="text-danger"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-4 bg-light">
            <Card.Body>
              <h5 className="fw-bold text-dark mb-3"><FaExclamationTriangle className="text-warning me-2"/> Missing Documents</h5>
              <p className="text-muted small mb-3">Please ensure you have uploaded the following standard documents for this category:</p>
              {missingDocs.length === 0 ? (
                <Alert variant="success" className="py-2 mb-0"><FaCheckCircle className="me-2"/> All standard documents uploaded!</Alert>
              ) : (
                <ul className="list-group list-group-flush bg-transparent">
                  {missingDocs.map((item, index) => (
                    <li key={index} className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center">
                      <span className="text-dark">{item}</span>
                      <Button variant="link" size="sm" className="p-0 text-decoration-none" onClick={() => {
                        setUploadData({ title: item, category: activeTab, expiry_date: '', file: null });
                        setShowModal(true);
                      }}>Upload</Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Upload Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered backdrop="static">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">Upload Document</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpload}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Category</Form.Label>
              <Form.Select 
                value={uploadData.category}
                disabled
                className="shadow-none bg-light"
              >
                {Object.keys(STANDARD_DOCUMENTS).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Document Title</Form.Label>
              <Form.Control 
                type="text" 
                placeholder="e.g. Identity Proof, Resume" 
                value={uploadData.title}
                readOnly
                className="shadow-none bg-light"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Expiry Date (Optional)</Form.Label>
              <Form.Control 
                type="date" 
                value={uploadData.expiry_date}
                onChange={(e) => setUploadData({...uploadData, expiry_date: e.target.value})}
                className="shadow-none"
              />
              <Form.Text className="text-muted">Required only for documents like Passports, Visas, or temporary contracts.</Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Select File</Form.Label>
              <Form.Control 
                type="file" 
                onChange={(e) => setUploadData({...uploadData, file: e.target.files[0]})}
                required
                className="shadow-none"
              />
              <Form.Text className="text-muted">
                Supported formats: PDF, DOC, DOCX, JPG, PNG. (Max 5MB)
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShowModal(false)} className="rounded-pill px-4">
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading} className="rounded-pill px-4 shadow-sm">
              {loading ? <Spinner size="sm" /> : 'Upload Document'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style type="text/css">
        {`
          .max-w-6xl { max-width: 1200px; }
          .document-card { transition: all 0.2s ease-in-out; }
          .document-card:hover { transform: translateY(-3px); box-shadow: 0 8px 15px rgba(0,0,0,0.1) !important; }
          .custom-tabs .nav-link { color: #6c757d; font-weight: 500; border: none; padding-bottom: 15px; margin-bottom: -1px; }
          .custom-tabs .nav-link.active { color: #0d6efd; background-color: transparent; border-bottom: 3px solid #0d6efd; }
          .custom-tabs .nav-link:hover:not(.active) { color: #495057; border-bottom: 3px solid #dee2e6; }
        `}
      </style>
    </Container>
  );
};

export default Documents;
