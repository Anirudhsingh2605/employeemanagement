import React, { useEffect, useState, useRef } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Table, Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployeeSalaries } from '../redux/slices/salarySlice';
import { FaFileInvoiceDollar, FaPrint, FaDownload } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const SalarySlip = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { salaries, loading, error } = useSelector((state) => state.salary);
  
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const empId = user?.employeeDetails?.id;
    if (empId) {
      dispatch(fetchEmployeeSalaries(empId));
    }
  }, [dispatch, user]);

  const handleViewSlip = (salary) => {
    setSelectedSalary(salary);
    setShowModal(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const input = document.getElementById('printable-salary-slip');
    // Hide footer during PDF generation
    const footer = document.getElementById('slip-footer-buttons');
    if (footer) footer.style.display = 'none';

    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Salary_Slip_${selectedSalary?.month}.pdf`);
      
      // Restore footer
      if (footer) footer.style.display = 'flex';
    }).catch(err => {
      console.error('Error generating PDF', err);
      if (footer) footer.style.display = 'flex';
    });
  };

  if (loading && salaries.length === 0) return <Spinner animation="border" className="d-block mx-auto mt-5" variant="primary" />;
  if (error) return <Container className="mt-5"><Alert variant="danger">{error}</Alert></Container>;

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary fw-bold mb-0">
          <FaFileInvoiceDollar className="me-2" /> My Salary Slips
        </h2>
      </div>

      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table responsive hover className="mb-0 align-middle">
              <thead className="bg-light">
                <tr>
                  <th className="px-4 py-3">Month</th>
                  <th className="py-3">Basic Salary</th>
                  <th className="py-3">Net Salary</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Payment Date</th>
                  <th className="text-end px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {salaries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
                      No salary records found for your account.
                    </td>
                  </tr>
                ) : (
                  salaries.map((salary) => (
                    <tr key={salary.id}>
                      <td className="px-4 fw-bold">{salary.month}</td>
                      <td>₹{salary.basic_salary}</td>
                      <td className="fw-bold text-success">₹{salary.net_salary}</td>
                      <td>
                        <span className={`badge ${salary.status === 'Paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {salary.status}
                        </span>
                      </td>
                      <td>{salary.payment_date || 'N/A'}</td>
                      <td className="text-end px-4">
                        <Button variant="outline-primary" size="sm" onClick={() => navigate(`/employee/payslip/${salary.id}`)}>
                          View Slip
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Salary Slip Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <div id="printable-salary-slip" className="p-4 bg-white">
          <Modal.Header closeButton className="border-bottom-0 pb-0 d-print-none">
            <Modal.Title className="fw-bold text-primary">Salary Slip</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="text-center mb-5">
              <h3 className="fw-bold text-dark mb-1">COMPANY NAME</h3>
              <p className="text-muted mb-0">Salary Slip for the month of {selectedSalary?.month}</p>
            </div>

            <Row className="mb-4 g-3 border-bottom pb-4">
              <Col sm={6}>
                <p className="mb-1 text-muted small fw-bold text-uppercase">Employee Name</p>
                <h6 className="fw-bold">{user?.employeeDetails?.first_name} {user?.employeeDetails?.last_name}</h6>
              </Col>
              <Col sm={6}>
                <p className="mb-1 text-muted small fw-bold text-uppercase">Employee ID</p>
                <h6 className="fw-bold">{user?.employeeDetails?.emp_id}</h6>
              </Col>
              <Col sm={6}>
                <p className="mb-1 text-muted small fw-bold text-uppercase">Department</p>
                <h6 className="fw-bold">{user?.employeeDetails?.Department?.name || 'N/A'}</h6>
              </Col>
              <Col sm={6}>
                <p className="mb-1 text-muted small fw-bold text-uppercase">Payment Date</p>
                <h6 className="fw-bold">{selectedSalary?.payment_date || 'Pending'}</h6>
              </Col>
            </Row>

            <Row className="g-4">
              <Col md={6}>
                <h6 className="fw-bold text-success mb-3 border-bottom pb-2">Earnings</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Basic Salary</span>
                  <span className="fw-semibold">₹{selectedSalary?.basic_salary}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Allowance</span>
                  <span className="fw-semibold">₹{selectedSalary?.allowance}</span>
                </div>
              </Col>
              <Col md={6}>
                <h6 className="fw-bold text-danger mb-3 border-bottom pb-2">Deductions</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Other Deductions</span>
                  <span className="fw-semibold">₹{selectedSalary?.deductions}</span>
                </div>
              </Col>
            </Row>

            <div className="mt-5 p-3 bg-light rounded d-flex justify-content-between align-items-center border">
              <h5 className="fw-bold mb-0">Net Salary</h5>
              <h4 className="fw-bold text-primary mb-0">₹{selectedSalary?.net_salary}</h4>
            </div>
            
            <div className="mt-5 pt-5 d-flex justify-content-between text-muted">
              <div className="text-center border-top pt-2" style={{ width: '200px' }}>
                Employee Signature
              </div>
              <div className="text-center border-top pt-2" style={{ width: '200px' }}>
                Director Signature
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer id="slip-footer-buttons" className="border-top-0 d-print-none mt-4 justify-content-end">
            <Button variant="light" onClick={() => setShowModal(false)}>Close</Button>
            <Button variant="info" className="text-white" onClick={handleDownloadPDF}>
              <FaDownload className="me-2" /> Download PDF
            </Button>
            <Button variant="primary" onClick={handlePrint}>
              <FaPrint className="me-2" /> Print Slip
            </Button>
          </Modal.Footer>
        </div>
      </Modal>

      {/* Print styles injected for the modal content */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-salary-slip, #printable-salary-slip * {
            visibility: visible;
          }
          #printable-salary-slip {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .d-print-none {
            display: none !important;
          }
          .modal-dialog {
            max-width: 100%;
            margin: 0;
          }
          .modal-content {
            border: none;
            box-shadow: none;
          }
        }
      `}</style>
    </Container>
  );
};

export default SalarySlip;
