import React, { useEffect, useState, useMemo } from 'react';
import { Container, Card, Button, Form, Alert, Spinner, Table, Badge, Modal, Row, Col, ListGroup } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { FaFileAlt, FaCheck, FaTimes, FaDownload, FaEye, FaSearch, FaFilter, FaExclamationTriangle, FaUserAlt, FaTrash } from 'react-icons/fa';
import { fetchAllDocumentsAdmin, updateDocumentStatus, deleteDocument, clearDocumentMessages } from '../redux/slices/documentSlice';

const AdminDocuments = () => {
  const dispatch = useDispatch();
  const { allDocuments, loading, error, successMessage } = useSelector(state => state.document);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    dispatch(fetchAllDocumentsAdmin());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage || error) {
      setTimeout(() => dispatch(clearDocumentMessages()), 3000);
      if (successMessage) {
        setShowRejectModal(false);
        setRejectionReason('');
        setSelectedDocId(null);
      }
    }
  }, [successMessage, error, dispatch]);

  const handleApprove = (id) => {
    if (window.confirm('Approve this document?')) {
      dispatch(updateDocumentStatus({ id, status: 'Approved' }));
    }
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;
    dispatch(updateDocumentStatus({ id: selectedDocId, status: 'Rejected', rejection_reason: rejectionReason }));
  };

  const openRejectModal = (id) => {
    setSelectedDocId(id);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this document permanently?')) {
      dispatch(deleteDocument(id));
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Group documents by employee
  const employeesWithDocs = useMemo(() => {
    const map = new Map();
    allDocuments.forEach(doc => {
      if (!doc.Employee) return; // Skip if no employee associated
      if (!map.has(doc.Employee.id)) {
        map.set(doc.Employee.id, {
          id: doc.Employee.id,
          firstName: doc.Employee.first_name || 'Unknown',
          lastName: doc.Employee.last_name || '',
          empId: doc.Employee.emp_id || '',
          pendingCount: 0,
          totalDocs: 0
        });
      }
      const emp = map.get(doc.Employee.id);
      emp.totalDocs += 1;
      if (doc.status === 'Pending') {
        emp.pendingCount += 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [allDocuments]);

  const filteredDocs = useMemo(() => {
    if (!selectedEmployeeId) return [];
    
    return allDocuments.filter(doc => {
      if (doc.employee_id !== selectedEmployeeId) return false;

      const safeTitle = doc.title || '';
      const matchSearch = safeTitle.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'All' || doc.status === statusFilter;
      
      return matchSearch && matchStatus;
    });
  }, [allDocuments, selectedEmployeeId, searchTerm, statusFilter]);

  const expiringDocs = useMemo(() => {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    
    return allDocuments.filter(doc => {
      if (!doc.expiry_date) return false;
      const exp = new Date(doc.expiry_date);
      return exp <= nextMonth && doc.status !== 'Rejected';
    });
  }, [allDocuments]);

  return (
    <Container fluid className="py-4 max-w-6xl mx-auto">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div className="d-flex align-items-center">
          <FaFileAlt className="text-primary fs-3 me-3 mb-1" />
          <h2 className="text-primary fw-bold mb-0">Document Management</h2>
        </div>
      </div>

      {error && <Alert variant="danger" className="rounded-3 shadow-sm">{error}</Alert>}
      {successMessage && <Alert variant="success" className="rounded-3 shadow-sm">{successMessage}</Alert>}

      {expiringDocs.length > 0 && (
        <Alert variant="warning" className="rounded-4 shadow-sm mb-4 d-flex align-items-start">
          <FaExclamationTriangle className="fs-4 me-3 mt-1 text-warning" />
          <div>
            <h5 className="fw-bold mb-1">Expiring Documents Alert</h5>
            <p className="mb-0">There are {expiringDocs.length} document(s) expiring within the next 30 days or already expired.</p>
          </div>
        </Alert>
      )}

      <Row>
        {/* Left Column: Employee List */}
        <Col md={4} lg={3} className="mb-4">
          <Card className="border-0 shadow-sm rounded-4 h-100">
            <Card.Header className="bg-light border-0 pt-4 pb-3 px-4 rounded-top-4">
              <div className="d-flex align-items-center mb-1">
                <FaUserAlt className="text-primary me-2" />
                <h5 className="fw-bold text-dark mb-0">Employees</h5>
              </div>
              <small className="text-muted d-block text-start">Select an employee to view docs</small>
            </Card.Header>
            <Card.Body className="p-0" style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {loading && employeesWithDocs.length === 0 ? (
                <div className="text-center p-4">
                  <Spinner animation="border" variant="primary" size="sm" />
                </div>
              ) : employeesWithDocs.length === 0 ? (
                <div className="text-center p-4 text-muted">
                  No documents uploaded yet.
                </div>
              ) : (
                <ListGroup variant="flush">
                  {employeesWithDocs.map(emp => (
                    <ListGroup.Item 
                      key={emp.id} 
                      action 
                      active={selectedEmployeeId === emp.id}
                      onClick={() => setSelectedEmployeeId(emp.id)}
                      className="border-0 px-4 py-3 d-flex justify-content-between align-items-center text-start"
                      style={{ cursor: 'pointer' }}
                    >
                      <div>
                        <div className={`fw-medium ${selectedEmployeeId === emp.id ? 'text-white' : 'text-dark'}`}>
                          {emp.firstName} {emp.lastName}
                        </div>
                        <small className={selectedEmployeeId === emp.id ? 'text-white-50' : 'text-muted'}>
                          {emp.empId}
                        </small>
                      </div>
                      {emp.pendingCount > 0 && (
                        <Badge bg="warning" text="dark" pill>
                          {emp.pendingCount}
                        </Badge>
                      )}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Column: Document Details */}
        <Col md={8} lg={9}>
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-3 d-flex gap-3 align-items-center flex-wrap bg-white rounded-top-4">
              <div className="flex-grow-1" style={{ minWidth: '250px' }}>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0 text-muted"><FaSearch /></span>
                  <Form.Control 
                    type="text" 
                    placeholder="Search by Document Title..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="shadow-none bg-light border-0"
                    disabled={!selectedEmployeeId}
                  />
                </div>
              </div>
              <div style={{ width: '220px' }}>
                <div className="input-group">
                  <span className="input-group-text bg-light border-0 text-muted"><FaFilter /></span>
                  <Form.Select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="shadow-none bg-light border-0"
                    disabled={!selectedEmployeeId}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
            {!selectedEmployeeId ? (
              <div className="text-center p-5 text-muted">
                <FaFileAlt size={48} className="opacity-25 mb-3" />
                <h5 className="fw-bold">No Employee Selected</h5>
                <p>Please select an employee from the list on the left to view their documents.</p>
              </div>
            ) : (
              <Table responsive hover className="mb-0 align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="py-3 px-4 border-0 text-muted fw-semibold" style={{ width: '40%' }}>Document Title</th>
                    <th className="py-3 px-4 border-0 text-muted fw-semibold" style={{ width: '20%' }}>Category</th>
                    <th className="py-3 px-4 border-0 text-muted fw-semibold" style={{ width: '20%' }}>Status</th>
                    <th className="py-3 px-4 border-0 text-muted fw-semibold text-end" style={{ width: '20%' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5 text-muted">No documents found matching the criteria.</td>
                    </tr>
                  ) : (
                    filteredDocs.map(doc => (
                      <tr key={doc.id}>
                        <td className="py-3 px-4">
                          <div className="fw-medium text-dark">{doc.title}</div>
                          <small className="text-muted d-block">Uploaded: {formatDateTime(doc.createdAt)}</small>
                          {doc.expiry_date && (
                            <small className={new Date(doc.expiry_date) < new Date() ? 'text-danger fw-bold' : 'text-warning fw-bold'}>
                              Expiry: {formatDateTime(doc.expiry_date)}
                            </small>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <Badge bg="secondary" className="rounded-pill fw-normal">{doc.category}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          {doc.status === 'Approved' && <Badge bg="success" className="rounded-pill"><FaCheck className="me-1"/> Approved</Badge>}
                          {doc.status === 'Rejected' && <Badge bg="danger" className="rounded-pill"><FaTimes className="me-1"/> Rejected</Badge>}
                          {doc.status === 'Pending' && <Badge bg="warning" text="dark" className="rounded-pill">Pending</Badge>}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="d-flex justify-content-end align-items-center gap-2 text-nowrap">
                          <Button 
                            variant="light" 
                            size="sm" 
                            className="rounded-circle text-primary me-2 shadow-sm"
                            title="View Document"
                            href={`http://localhost:5000/${doc.file_url}`}
                            target="_blank"
                          >
                            <FaEye />
                          </Button>
                          
                          {doc.status === 'Pending' && (
                            <>
                              <Button variant="success" size="sm" className="rounded-circle me-2 shadow-sm" title="Approve" onClick={() => handleApprove(doc.id)}>
                                <FaCheck />
                              </Button>
                              <Button variant="danger" size="sm" className="rounded-circle me-2 shadow-sm" title="Reject" onClick={() => openRejectModal(doc.id)}>
                                <FaTimes />
                              </Button>
                            </>
                          )}
    
                          <Button variant="outline-danger" size="sm" className="rounded-circle border-0 shadow-sm" title="Delete" onClick={() => handleDelete(doc.id)}>
                            <FaTrash />
                          </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>
      </Row>

      {/* Reject Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-danger">Reject Document</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRejectSubmit}>
          <Modal.Body>
            <Form.Group>
              <Form.Label className="fw-medium">Reason for Rejection</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                placeholder="Provide a reason so the employee knows what to fix..." 
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                required
                className="shadow-none bg-light"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShowRejectModal(false)} className="rounded-pill px-4">
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={loading} className="rounded-pill px-4 shadow-sm">
              {loading ? <Spinner size="sm" /> : 'Confirm Rejection'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style type="text/css">
        {`
          .max-w-6xl { max-width: 1200px; }
          .list-group-item.active {
            background-color: #0d6efd;
            border-color: #0d6efd;
          }
        `}
      </style>
    </Container>
  );
};

export default AdminDocuments;
