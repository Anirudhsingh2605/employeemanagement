import React, { useEffect, useState } from 'react';
import { Container, Card, Table, Button, Modal, Form, Spinner, Alert, Row, Col, Tabs, Tab } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllSalaries, addSalary, updateSalary, deleteSalary, clearSalaryError, clearSalarySuccess } from '../redux/slices/salarySlice';
import { FaPlus, FaEdit, FaTrash, FaMoneyBillWave, FaFileInvoiceDollar } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Salary = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { salaries, loading, error, successMessage } = useSelector((state) => state.salary);
  const [employees, setEmployees] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  
  const defaultFormData = {
    id: null,
    employee_id: '',
    month: '',
    working_days: 0,
    lop_days: 0,
    basic_salary: 0,
    hra: 0,
    bonus: 0,
    pf_earnings: 0,
    flexible_benefit: 0,
    professional_tax_earnings: 0,
    additional_benefits: 0,
    mobile: 0,
    weekend_allowance: 0,
    incentive: 0,
    reimbursement: 0,
    income_tax: 0,
    lop_deduction: 0,
    pf_deduction: 0,
    professional_tax_deduction: 0,
    status: 'Pending',
    payment_date: ''
  };

  const [formData, setFormData] = useState(defaultFormData);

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
    setFormData(defaultFormData);
  };

  const handleShow = () => setShowModal(true);

  const handleEdit = (salary) => {
    setFormData({
      id: salary.id,
      employee_id: salary.employee_id,
      month: salary.month,
      working_days: salary.working_days || 0,
      lop_days: salary.lop_days || 0,
      basic_salary: salary.basic_salary || 0,
      hra: salary.hra || 0,
      bonus: salary.bonus || 0,
      pf_earnings: salary.pf_earnings || 0,
      flexible_benefit: salary.flexible_benefit || 0,
      professional_tax_earnings: salary.professional_tax_earnings || 0,
      additional_benefits: salary.additional_benefits || 0,
      mobile: salary.mobile || 0,
      weekend_allowance: salary.weekend_allowance || 0,
      incentive: salary.incentive || 0,
      reimbursement: salary.reimbursement || 0,
      income_tax: salary.income_tax || 0,
      lop_deduction: salary.lop_deduction || 0,
      pf_deduction: salary.pf_deduction || 0,
      professional_tax_deduction: salary.professional_tax_deduction || 0,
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
                  <th className="py-3">Net Salary</th>
                  <th className="py-3">Status</th>
                  <th className="text-end px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && salaries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <Spinner animation="border" variant="primary" />
                    </td>
                  </tr>
                ) : salaries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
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
                      <td className="fw-bold">₹{salary.net_salary}</td>
                      <td>
                        <span className={`badge ${salary.status === 'Paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {salary.status}
                        </span>
                      </td>
                      <td className="text-end px-4">
                        <div className="d-flex justify-content-end gap-2 flex-nowrap">
                          <Button variant="outline-success" size="sm" onClick={() => navigate(`/finance/payslip/${salary.id}`)}>
                            <FaFileInvoiceDollar /> Payslip
                          </Button>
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
      <Modal show={showModal} onHide={handleClose} size="xl" centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">
            {isEdit ? 'Edit Salary Record' : 'Process New Salary'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row className="g-3 mb-3">
              <Col md={4}>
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
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Salary Month</Form.Label>
                  <Form.Control type="month" name="month" value={formData.month} onChange={handleChange} required />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Working Days</Form.Label>
                  <Form.Control type="number" name="working_days" value={formData.working_days} onChange={handleChange} required />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>LOP Days</Form.Label>
                  <Form.Control type="number" name="lop_days" value={formData.lop_days} onChange={handleChange} required />
                </Form.Group>
              </Col>
            </Row>

            <Tabs defaultActiveKey="earnings" id="salary-tabs" className="mb-3">
              <Tab eventKey="earnings" title="Earnings (A & B)">
                <Row className="g-3">
                  <Col md={4}>
                    <Form.Group><Form.Label>Basic Salary (₹)</Form.Label>
                    <Form.Control type="number" name="basic_salary" value={formData.basic_salary} onChange={handleChange} required /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>HRA (₹)</Form.Label>
                    <Form.Control type="number" name="hra" value={formData.hra} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Bonus/Statutory Bonus (₹)</Form.Label>
                    <Form.Control type="number" name="bonus" value={formData.bonus} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>PF (₹)</Form.Label>
                    <Form.Control type="number" name="pf_earnings" value={formData.pf_earnings} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Flexible Benefit (₹)</Form.Label>
                    <Form.Control type="number" name="flexible_benefit" value={formData.flexible_benefit} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Professional Tax (₹)</Form.Label>
                    <Form.Control type="number" name="professional_tax_earnings" value={formData.professional_tax_earnings} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Additional Benefits (₹)</Form.Label>
                    <Form.Control type="number" name="additional_benefits" value={formData.additional_benefits} onChange={handleChange} /></Form.Group>
                  </Col>
                </Row>
              </Tab>
              
              <Tab eventKey="misc" title="Miscellaneous (C)">
                <Row className="g-3">
                  <Col md={4}>
                    <Form.Group><Form.Label>Mobile (₹)</Form.Label>
                    <Form.Control type="number" name="mobile" value={formData.mobile} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Weekend Allowance (₹)</Form.Label>
                    <Form.Control type="number" name="weekend_allowance" value={formData.weekend_allowance} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Incentive (₹)</Form.Label>
                    <Form.Control type="number" name="incentive" value={formData.incentive} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Reimbursement (₹)</Form.Label>
                    <Form.Control type="number" name="reimbursement" value={formData.reimbursement} onChange={handleChange} /></Form.Group>
                  </Col>
                </Row>
              </Tab>

              <Tab eventKey="deductions" title="Deductions (D)">
                <Row className="g-3">
                  <Col md={4}>
                    <Form.Group><Form.Label>Income Tax (₹)</Form.Label>
                    <Form.Control type="number" name="income_tax" value={formData.income_tax} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>LOP (₹)</Form.Label>
                    <Form.Control type="number" name="lop_deduction" value={formData.lop_deduction} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>PF (₹)</Form.Label>
                    <Form.Control type="number" name="pf_deduction" value={formData.pf_deduction} onChange={handleChange} /></Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group><Form.Label>Professional Tax (₹)</Form.Label>
                    <Form.Control type="number" name="professional_tax_deduction" value={formData.professional_tax_deduction} onChange={handleChange} /></Form.Group>
                  </Col>
                </Row>
              </Tab>
            </Tabs>

            <hr />
            <Row className="g-3 mt-2">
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
                  <Form.Control type="date" name="payment_date" value={formData.payment_date} onChange={handleChange} />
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
