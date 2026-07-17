import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { FaUserCircle, FaEnvelope, FaBuilding, FaIdCard, FaCalendarAlt } from 'react-icons/fa';
import api from '../services/api';

const EmployeeProfile = () => {
  const { user } = useSelector((state) => state.auth);
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      try {
        const empId = user?.employeeDetails?.id;
        if (!user || !empId) {
          setError('Employee details not found. Please contact administration.');
          setLoading(false);
          return;
        }
        
        const response = await api.get(`/employees/${empId}`);
        setEmployeeDetails(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load your details.');
        setLoading(false);
      }
    };

    fetchEmployeeDetails();
  }, [user]);

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" variant="primary" />;
  if (error) return <Container className="mt-5"><Alert variant="danger">{error}</Alert></Container>;

  return (
    <Container fluid className="py-4 px-4 bg-light" style={{ minHeight: 'calc(100vh - 60px)' }}>
      <h2 className="mb-4 text-primary fw-bold">My Profile</h2>
      
      <Row>
        <Col lg={4} md={6} className="mb-4">
          <Card className="shadow-sm border-0 h-100 rounded-3">
            <Card.Body className="text-center p-4">
              {employeeDetails?.photo_url ? (
                <img 
                  src={`http://localhost:5000/${employeeDetails.photo_url}`} 
                  alt="Profile" 
                  className="rounded-circle mb-3 object-fit-cover shadow-sm"
                  style={{ width: '120px', height: '120px', border: '3px solid #0d6efd' }}
                />
              ) : (
                <FaUserCircle size={120} className="text-secondary mb-3 opacity-75" />
              )}
              <h5 className="text-primary fw-bold mb-1">{employeeDetails?.emp_id}</h5>
              <h4 className="fw-bold mb-1">{employeeDetails?.first_name} {employeeDetails?.last_name}</h4>
              <span className="badge bg-primary px-3 py-2 rounded-pill shadow-sm mt-2">{user?.role}</span>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8} md={6} className="mb-4">
          <Card className="shadow-sm border-0 h-100 rounded-3">
            <Card.Header className="bg-white border-bottom-0 pt-4 pb-0 px-4">
              <h5 className="fw-bold text-dark mb-0">Personal Information</h5>
            </Card.Header>
            <Card.Body className="p-4">
              <Row className="g-4">
                <Col sm={12} md={6}>
                  <div className="d-flex align-items-center p-3 border rounded shadow-sm">
                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle text-primary me-3 flex-shrink-0">
                      <FaEnvelope size={20} />
                    </div>
                    <div className="text-start" style={{ wordBreak: 'break-word' }}>
                      <p className="text-muted mb-0 small text-uppercase fw-bold">Email</p>
                      <h6 className="mb-0 fw-semibold">{user?.email}</h6>
                    </div>
                  </div>
                </Col>
                <Col sm={12} md={6}>
                  <div className="d-flex align-items-center p-3 border rounded shadow-sm">
                    <div className="bg-info bg-opacity-10 p-3 rounded-circle text-info me-3 flex-shrink-0">
                      <FaBuilding size={20} />
                    </div>
                    <div className="text-start" style={{ wordBreak: 'break-word' }}>
                      <p className="text-muted mb-0 small text-uppercase fw-bold">Department</p>
                      <h6 className="mb-0 fw-semibold">{employeeDetails?.Department?.name || 'Unassigned'}</h6>
                    </div>
                  </div>
                </Col>
                <Col sm={12} md={6}>
                  <div className="d-flex align-items-center p-3 border rounded shadow-sm">
                    <div className="bg-success bg-opacity-10 p-3 rounded-circle text-success me-3 flex-shrink-0">
                      <FaIdCard size={20} />
                    </div>
                    <div className="text-start" style={{ wordBreak: 'break-word' }}>
                      <p className="text-muted mb-0 small text-uppercase fw-bold">Contact</p>
                      <h6 className="mb-0 fw-semibold">{employeeDetails?.contact || 'N/A'}</h6>
                    </div>
                  </div>
                </Col>
                <Col sm={12} md={6}>
                  <div className="d-flex align-items-center p-3 border rounded shadow-sm">
                    <div className="bg-warning bg-opacity-10 p-3 rounded-circle text-warning me-3 flex-shrink-0">
                      <FaCalendarAlt size={20} />
                    </div>
                    <div className="text-start" style={{ wordBreak: 'break-word' }}>
                      <p className="text-muted mb-0 small text-uppercase fw-bold">Date of Birth</p>
                      <h6 className="mb-0 fw-semibold">{employeeDetails?.dob || 'N/A'}</h6>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EmployeeProfile;
