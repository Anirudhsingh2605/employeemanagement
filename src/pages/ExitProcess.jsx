import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Badge, Modal, Form, Spinner, Row, Col, Alert } from 'react-bootstrap';
import { FaUserTimes, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import api from '../services/api';

const ExitProcess = () => {
  const [processes, setProcesses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProcess, setCurrentProcess] = useState({
    employee_id: '',
    resignation_date: '',
    last_working_day: '',
    reason: '',
    clearance_it: 'Pending',
    clearance_finance: 'Pending',
    clearance_hr: 'Pending',
    status: 'Pending',
    exit_type: 'Resignation',
    notice_period_served: true,
    fnf_status: 'Pending'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [processRes, empRes] = await Promise.all([
        api.get('/exit-process'),
        api.get('/employees')
      ]);
      setProcesses(processRes.data.data || []);
      setEmployees(empRes.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(`Failed to load data: ${err.response?.data?.message || err.message}`);
      setLoading(false);
    }
  };

  const handleShow = (process = null) => {
    if (process) {
      setCurrentProcess(process);
      setIsEditing(true);
    } else {
      setCurrentProcess({
        employee_id: '',
        resignation_date: '',
        last_working_day: '',
        reason: '',
        clearance_it: 'Pending',
        clearance_finance: 'Pending',
        clearance_hr: 'Pending',
        status: 'Pending',
        exit_type: 'Resignation',
        notice_period_served: true,
        fnf_status: 'Pending'
      });
      setIsEditing(false);
    }
    setShowModal(true);
  };

  const handleClose = () => setShowModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/exit-process/${currentProcess.id}`, currentProcess);
      } else {
        await api.post('/exit-process', currentProcess);
      }
      fetchData();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exit process record?')) {
      try {
        await api.delete(`/exit-process/${id}`);
        fetchData();
      } catch (err) {
        alert('Delete failed');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
      case 'Cleared': return 'success';
      case 'Pending': return 'warning';
      case 'Approved': return 'primary';
      default: return 'secondary';
    }
  };

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger" className="m-4">{error}</Alert>;

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 text-primary fw-bold"><FaUserTimes className="me-2"/> Exit Process</h2>
        <Button variant="primary" onClick={() => handleShow()}>
          <FaPlus className="me-2" /> Initiate Exit
        </Button>
      </div>

      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead className="bg-light">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Resignation Date</th>
                  <th className="px-4 py-3">Last Working Day</th>
                  <th className="px-4 py-3 text-center">Exit Type</th>
                  <th className="px-4 py-3 text-center">FnF Status</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(processes || []).map((process) => (
                  <tr key={process.id}>
                    <td className="px-4 fw-bold">
                      {process.Employee?.first_name} {process.Employee?.last_name}
                      <div className="text-muted small">{process.Employee?.emp_id}</div>
                    </td>
                    <td className="px-4">{new Date(process.resignation_date).toLocaleDateString()}</td>
                    <td className="px-4">{new Date(process.last_working_day).toLocaleDateString()}</td>
                    <td className="px-4 text-center">
                      <Badge bg="info">{process.exit_type}</Badge>
                    </td>
                    <td className="px-4 text-center">
                      <Badge bg={getStatusBadge(process.fnf_status)}>{process.fnf_status}</Badge>
                    </td>
                    <td className="px-4 text-center">
                      <Badge bg={getStatusBadge(process.status)}>{process.status}</Badge>
                    </td>
                    <td className="px-4 text-end text-nowrap">
                      <Button variant="light" size="sm" className="me-2" onClick={() => handleShow(process)}>
                        <FaEdit className="text-primary" />
                      </Button>
                      <Button variant="light" size="sm" onClick={() => handleDelete(process.id)}>
                        <FaTrash className="text-danger" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {processes.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">No exit processes found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>{isEditing ? 'Update Exit Process' : 'Initiate Exit Process'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row className="mb-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Employee</Form.Label>
                  <Form.Select 
                    value={currentProcess.employee_id}
                    onChange={(e) => setCurrentProcess({...currentProcess, employee_id: e.target.value})}
                    required
                    disabled={isEditing}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.emp_id})</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Exit Type</Form.Label>
                  <Form.Select 
                    value={currentProcess.exit_type}
                    onChange={(e) => setCurrentProcess({...currentProcess, exit_type: e.target.value})}
                    disabled={isEditing && currentProcess.status === 'Completed'}
                  >
                    <option value="Resignation">Resignation</option>
                    <option value="Termination">Termination</option>
                    <option value="Absconding">Absconding</option>
                    <option value="Retirement">Retirement</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Resignation Date</Form.Label>
                  <Form.Control 
                    type="date"
                    value={currentProcess.resignation_date}
                    onChange={(e) => setCurrentProcess({...currentProcess, resignation_date: e.target.value})}
                    required
                    disabled={isEditing && currentProcess.status === 'Completed'}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Last Working Day (LWD)</Form.Label>
                  <Form.Control 
                    type="date"
                    value={currentProcess.last_working_day}
                    onChange={(e) => setCurrentProcess({...currentProcess, last_working_day: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Reason for Leaving</Form.Label>
              <Form.Control 
                as="textarea"
                rows={3}
                value={currentProcess.reason}
                onChange={(e) => setCurrentProcess({...currentProcess, reason: e.target.value})}
                disabled={isEditing && currentProcess.status === 'Completed'}
              />
            </Form.Group>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Check 
                    type="switch"
                    id="notice-period-switch"
                    label="Notice Period Served"
                    checked={currentProcess.notice_period_served}
                    onChange={(e) => setCurrentProcess({...currentProcess, notice_period_served: e.target.checked})}
                    disabled={isEditing && currentProcess.status === 'Completed'}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                {isEditing && (
                  <Form.Group>
                    <Form.Label>Full & Final (FnF) Status</Form.Label>
                    <Form.Select 
                      value={currentProcess.fnf_status}
                      onChange={(e) => setCurrentProcess({...currentProcess, fnf_status: e.target.value})}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Cleared">Cleared</option>
                    </Form.Select>
                  </Form.Group>
                )}
              </Col>
            </Row>

            {isEditing && (
              <div className="p-3 bg-light rounded mt-4">
                <Row>
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Final Status</Form.Label>
                      <Form.Select 
                        value={currentProcess.status}
                        onChange={(e) => setCurrentProcess({...currentProcess, status: e.target.value})}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Completed">Completed</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit">
              {isEditing ? 'Save Changes' : 'Initiate'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ExitProcess;
