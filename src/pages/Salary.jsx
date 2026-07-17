import React, { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Modal, Form, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllSalaries, addSalary, updateSalary, deleteSalary, clearSalaryError, clearSalarySuccess } from '../redux/slices/salarySlice';
import { FaPlus, FaEdit, FaTrash, FaMoneyBillWave } from 'react-icons/fa';
import api from '../services/api';

const Salary = () => {
  const dispatch = useDispatch();
  const { salaries, loading, error, successMessage } = useSelector((state) => state.salary);
  const [employees, setEmployees] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    employee_id: '',
    month: '',
    basic_salary: '',
    allowance: '',
    deductions: '',
    status: 'Pending',
    payment_date: ''
  });

  useEffect(() => {
    dispatch(fetchAllSalaries());
    const getEmployees = async () => {
      try {
        const res = await api.get('/employees');
        setEmployees(res.data);
      } catch (err) {
        console.error('Failed to fetch employees', err);
      }
    };
    getEmployees();
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      setTimeout(() => dispatch(clearSalarySuccess()), 3000);
      setShowModal(false);
      dispatch(fetchAllSalaries());
    }
    if (error) {
      setTimeout(() => dispatch(clearSalaryError()), 5000);
    }
  }, [successMessage, error, dispatch]);

  const handleClose = () => {
    setShowModal(false);
    setIsEdit(false);
    setFormData({
      id: null,
      employee_id: '',
      month: '',
      basic_salary: '',
      allowance: '',
      deductions: '',
      status: 'Pending',
      payment_date: ''
    });
  };

  const handleShow = () => setShowModal(true);

  const handleEdit = (salary) => {
    setFormData({
      id: salary.id,
      employee_id: salary.employee_id,
      month: salary.month,
      basic_salary: salary.basic_salary,
      allowance: salary.allowance,
      deductions: salary.deductions,
      status: salary.status,
      payment_date: salary.payment_date || ''
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this salary record?')) {
      dispatch(deleteSalary(id));
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEdit) {
      dispatch(updateSalary({ id: formData.id, salaryData: formData }));
    } else {
      dispatch(addSalary(formData));
    }
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary fw-bold mb-0">
          <FaMoneyBillWave className="me-2" /> Salary Management
        </h2>
        <Button variant="primary" onClick={handleShow} className="d-flex align-items-center">
          <FaPlus className="me-2" /> Process Salary
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead className="bg-light">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="py-3">Month</th>
                  <th className="py-3">Basic</th>
                  <th className="py-3">Allowance</th>
                  <th className="py-3">Deductions</th>
                  <th className="py-3">Net Salary</th>
                  <th className="py-3">Status</th>
                  <th className="text-end px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && salaries.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-5">
                      <Spinner animation="border" variant="primary" />
                    </td>
                  </tr>
                ) : salaries.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-5 text-muted">
                      No salary records found.
                    </td>
                  </tr>
                ) : (
                  salaries.map((salary) => (
                    <tr key={salary.id}>
                      <td className="px-4">
                        <div className="fw-bold">{salary.Employee?.first_name} {salary.Employee?.last_name}</div>
                        <div className="small text-muted">{salary.Employee?.emp_id}</div>
                      </td>
                      <td>{salary.month}</td>
                      <td>₹{salary.basic_salary}</td>
                      <td className="text-success">+₹{salary.allowance}</td>
                      <td className="text-danger">-₹{salary.deductions}</td>
                      <td className="fw-bold">₹{salary.net_salary}</td>
                      <td>
                        <span className={`badge ${salary.status === 'Paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {salary.status}
                        </span>
                      </td>
                      <td className="text-end px-4">
                        <div className="d-flex justify-content-end gap-2 flex-nowrap">
                          <Button variant="outline-primary" size="sm" onClick={() => handleEdit(salary)}>
                            <FaEdit />
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleDelete(salary.id)}>
                            <FaTrash />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Salary Modal */}
      <Modal show={showModal} onHide={handleClose} size="lg" centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">
            {isEdit ? 'Edit Salary Record' : 'Process New Salary'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Employee</Form.Label>
                  <Form.Select 
                    name="employee_id" 
                    value={formData.employee_id} 
                    onChange={handleChange} 
                    required
                    disabled={isEdit}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.emp_id} - {emp.first_name} {emp.last_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Salary Month</Form.Label>
                  <Form.Control 
                    type="month" 
                    name="month" 
                    value={formData.month} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Basic Salary (₹)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="basic_salary" 
                    value={formData.basic_salary} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Allowance (₹)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="allowance" 
                    value={formData.allowance} 
                    onChange={handleChange} 
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Deductions (₹)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="deductions" 
                    value={formData.deductions} 
                    onChange={handleChange} 
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Status</Form.Label>
                  <Form.Select name="status" value={formData.status} onChange={handleChange}>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Payment Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    name="payment_date" 
                    value={formData.payment_date} 
                    onChange={handleChange} 
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner size="sm" /> : isEdit ? 'Update Salary' : 'Save Salary'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </Container>
  );
};

export default Salary;
