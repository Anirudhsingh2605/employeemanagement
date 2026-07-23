import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { FaEdit, FaTrash, FaPlus, FaEye } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [show, setShow] = useState(false);
  const [showView, setShowView] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEmp, setCurrentEmp] = useState({ 
    id: null, first_name: '', last_name: '', email: '', password: '', role_name: 'Employee', department_id: '', 
    dob: '', gender: 'Male', contact: '', address: '', photo: null, total_leaves: 12 
  });

  const location = useLocation();
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        api.get('/employees'),
        api.get('/departments')
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (location.state?.action === 'create' && location.state?.role) {
      handleShow();
      setCurrentEmp(prev => ({ ...prev, role_name: location.state.role }));
      // Clear the state so it doesn't trigger again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleClose = () => {
    setShow(false);
    setIsEditing(false);
    setCurrentEmp({ 
      id: null, first_name: '', last_name: '', email: '', password: '', role_name: 'Employee', department_id: '', 
      dob: '', gender: 'Male', contact: '', address: '', photo: null, total_leaves: 12 
    });
  };

  const handleShow = (emp = null) => {
    if (emp) {
      setIsEditing(true);
      setCurrentEmp({
        ...emp,
        email: emp.User?.email || '',
        password: '',
        role_name: emp.User?.Role?.name || 'Employee',
        department_id: emp.department_id || '',
        total_leaves: emp.total_leaves || 12
      });
    } else {
      setCurrentEmp({ 
        id: null, first_name: '', last_name: '', email: '', password: '', role_name: 'Employee', department_id: '', 
        dob: '', gender: 'Male', contact: '', address: '', photo: null, total_leaves: 12 
      });
    }
    setShow(true);
  };

  const handleShowView = (emp) => {
    setCurrentEmp({
      ...emp,
      email: emp.User?.email || '',
      department_id: emp.department_id || ''
    });
    setShowView(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(currentEmp).forEach(key => {
      if (currentEmp[key] !== null && currentEmp[key] !== '') {
        formData.append(key, currentEmp[key]);
      }
    });

    try {
      if (isEditing) {
        await api.put(`/employees/${currentEmp.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/employees', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      fetchData();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving employee');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee? This will also delete their user account.')) {
      try {
        await api.delete(`/employees/${id}`);
        fetchData();
      } catch (err) {
        alert('Error deleting employee');
      }
    }
  };

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Employees</h2>
        <Button variant="primary" onClick={() => handleShow()}>
          <FaPlus className="me-2" /> Add Employee
        </Button>
      </div>

      <Table striped bordered hover responsive className="bg-white shadow-sm">
        <thead className="bg-light">
          <tr>
            <th>Emp ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Role</th>
            <th>Contact</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td><strong>{emp.emp_id}</strong></td>
              <td>{emp.first_name} {emp.last_name}</td>
              <td>{emp.User?.email}</td>
              <td>{emp.Department?.name || 'N/A'}</td>
              <td>{emp.User?.Role?.name || 'Employee'}</td>
              <td>{emp.contact}</td>
              <td>
                <div className="d-flex gap-2">
                  <Button variant="info" size="sm" className="text-white" onClick={() => handleShowView(emp)}>
                    <FaEye />
                  </Button>
                  <Button variant="warning" size="sm" onClick={() => handleShow(emp)}>
                    <FaEdit />
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(emp.id)}>
                    <FaTrash />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {employees.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center text-muted">No employees found.</td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal show={show} onHide={handleClose} size="lg">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? 'Edit Employee' : 'Add Employee'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control type="text" required value={currentEmp.first_name} onChange={(e) => setCurrentEmp({...currentEmp, first_name: e.target.value})} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control type="text" required value={currentEmp.last_name} onChange={(e) => setCurrentEmp({...currentEmp, last_name: e.target.value})} />
                </Form.Group>
              </Col>
            </Row>
            
            {!isEditing ? (
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email (Used for login)</Form.Label>
                    <Form.Control type="email" required value={currentEmp.email} onChange={(e) => setCurrentEmp({...currentEmp, email: e.target.value})} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control type="text" placeholder="Set password" required value={currentEmp.password} onChange={(e) => setCurrentEmp({...currentEmp, password: e.target.value})} />
                  </Form.Group>
                </Col>
              </Row>
            ) : (
              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>New Password (Optional)</Form.Label>
                    <Form.Control type="text" placeholder="Enter new password to change it, or leave blank" value={currentEmp.password} onChange={(e) => setCurrentEmp({...currentEmp, password: e.target.value})} />
                  </Form.Group>
                </Col>
              </Row>
            )}

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Department</Form.Label>
                  <Form.Select required value={currentEmp.department_id} onChange={(e) => setCurrentEmp({...currentEmp, department_id: e.target.value})}>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select required value={currentEmp.role_name} onChange={(e) => setCurrentEmp({...currentEmp, role_name: e.target.value})}>
                    <option value="Employee">Employee</option>
                    <option value="HR Admin">HR Admin</option>
                    <option value="Finance">Finance</option>
                    <option value="Recruiter">Recruiter</option>
                    <option value="Manager">Manager</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Contact</Form.Label>
                  <Form.Control type="text" required value={currentEmp.contact} onChange={(e) => setCurrentEmp({...currentEmp, contact: e.target.value})} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select required value={currentEmp.gender} onChange={(e) => setCurrentEmp({...currentEmp, gender: e.target.value})}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control type="date" required value={currentEmp.dob} onChange={(e) => setCurrentEmp({...currentEmp, dob: e.target.value})} />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Total Annual Leaves</Form.Label>
                  <Form.Control type="number" min="0" required value={currentEmp.total_leaves} onChange={(e) => setCurrentEmp({...currentEmp, total_leaves: e.target.value})} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>PAN Number</Form.Label>
                  <Form.Control type="text" value={currentEmp.pan_number || ''} onChange={(e) => setCurrentEmp({...currentEmp, pan_number: e.target.value})} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Bank Name</Form.Label>
                  <Form.Control type="text" value={currentEmp.bank_name || ''} onChange={(e) => setCurrentEmp({...currentEmp, bank_name: e.target.value})} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Bank Account No.</Form.Label>
                  <Form.Control type="text" value={currentEmp.bank_account || ''} onChange={(e) => setCurrentEmp({...currentEmp, bank_account: e.target.value})} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>UAN No.</Form.Label>
                  <Form.Control type="text" value={currentEmp.uan_no || ''} onChange={(e) => setCurrentEmp({...currentEmp, uan_no: e.target.value})} />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Photo Profile</Form.Label>
              <Form.Control type="file" accept="image/*" required={!isEditing} onChange={(e) => setCurrentEmp({...currentEmp, photo: e.target.files[0]})} />
            </Form.Group>

          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit">{isEditing ? 'Update' : 'Save Employee'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
      {/* View Modal */}
      <Modal show={showView} onHide={() => setShowView(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Employee Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="mb-4">
            <Col md={4} className="text-center">
              {currentEmp.photo_url ? (
                <img src={`http://localhost:5000/${currentEmp.photo_url}`} alt="Profile" className="rounded-circle object-fit-cover shadow-sm mb-3" style={{width: '150px', height: '150px', border: '3px solid #0d6efd'}} />
              ) : (
                <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 shadow-sm" style={{width: '150px', height: '150px', border: '3px solid #0d6efd'}}>
                  <span className="text-white fs-1">{currentEmp.first_name?.[0]}{currentEmp.last_name?.[0]}</span>
                </div>
              )}
            </Col>
            <Col md={8}>
              <h5 className="text-primary mb-1 fw-bold">{currentEmp.emp_id}</h5>
              <h3 className="fw-bold mb-1">{currentEmp.first_name} {currentEmp.last_name}</h3>
              <p className="text-muted mb-3 fs-5">{currentEmp.Department?.name || 'No Department'}</p>
              
              <Row className="g-3">
                <Col sm={6}>
                  <p className="mb-1 text-muted small fw-bold text-uppercase">Email</p>
                  <p className="fw-semibold">{currentEmp.email}</p>
                </Col>
                <Col sm={6}>
                  <p className="mb-1 text-muted small fw-bold text-uppercase">Contact</p>
                  <p className="fw-semibold">{currentEmp.contact}</p>
                </Col>
                <Col sm={6}>
                  <p className="mb-1 text-muted small fw-bold text-uppercase">Gender</p>
                  <p className="fw-semibold">{currentEmp.gender}</p>
                </Col>
                <Col sm={6}>
                  <p className="mb-1 text-muted small fw-bold text-uppercase">Date of Birth</p>
                  <p className="fw-semibold">{currentEmp.dob}</p>
                </Col>
                <Col sm={12}>
                  <p className="mb-1 text-muted small fw-bold text-uppercase">Address</p>
                  <p className="fw-semibold">{currentEmp.address}</p>
                </Col>
              </Row>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowView(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default Employees;
