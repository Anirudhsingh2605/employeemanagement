import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Spinner, Alert, Badge } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { FaTasks, FaCalendarAlt, FaFileAlt, FaCheckCircle, FaHourglassHalf, FaCalendarCheck, FaMoneyBillWave, FaUserTie, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const EmployeeDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/employee-stats');
        setStats(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard statistics.');
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const quickLinks = [
    { title: 'Mark Attendance', icon: <FaCalendarCheck size={28} />, path: '/employee/attendance', color: 'info' },
    { title: 'Apply Leave', icon: <FaCalendarAlt size={28} />, path: '/employee/apply-leave', color: 'success' },
    { title: 'Leave Status', icon: <FaHourglassHalf size={28} />, path: '/employee/leave-status', color: 'warning' },
    { title: 'My Tasks', icon: <FaTasks size={28} />, path: '/employee/tasks', color: 'primary' },
    { title: 'Salary Slip', icon: <FaMoneyBillWave size={28} />, path: '/employee/salary-slip', color: 'danger' },
    { title: 'My Documents', icon: <FaFileAlt size={28} />, path: '/employee/documents', color: 'secondary' },
    { title: 'My Profile', icon: <FaUserTie size={28} />, path: '/employee/profile', color: 'dark' }
  ];

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5 text-primary" />;
  if (error) return <Container className="mt-5"><Alert variant="danger">{error}</Alert></Container>;

  return (
    <Container fluid className="py-4 px-4 bg-light" style={{ minHeight: 'calc(100vh - 60px)' }}>
      {/* Hero Section */}
      <div className="mb-4 d-flex justify-content-between align-items-end flex-wrap gap-3">
        <div>
          <h2 className="text-dark fw-bold mb-1">
            Welcome back, <span className="text-primary">{user?.employeeDetails?.first_name || 'Employee'}</span>! 👋
          </h2>
          <p className="text-muted mb-0 fs-5">Here is what's happening with your work today.</p>
        </div>
        <div>
          <Badge bg="primary" className="px-3 py-2 fs-6 rounded-pill shadow-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Badge>
        </div>
      </div>
      
      {/* Statistics Row */}
      <Row className="g-4 mb-5">
        <Col xs={12} sm={6} xl={3}>
          <Card className="border-0 shadow-sm rounded-4 h-100 bg-white overflow-hidden" style={{ borderLeft: '5px solid #0dcaf0' }}>
            <Card.Body className="p-2 p-sm-3 d-flex flex-row align-items-center justify-content-between text-start gap-2">
              <div className="flex-grow-1 pe-1 overflow-hidden" style={{ minWidth: 0 }}>
                <p className="text-muted text-uppercase fw-bold mb-1 text-nowrap" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }} title="Attendance">Attendance</p>
                <h3 className="fw-bold text-dark mb-1 text-nowrap">{stats?.presentDays || 0} <span className="text-muted fw-normal" style={{ fontSize: '0.85rem' }}>Days</span></h3>
                <div className="text-info fw-semibold text-nowrap" style={{ fontSize: '0.75rem' }} title="Present this month">Present this month</div>
              </div>
              <div className="bg-info bg-opacity-10 rounded-circle text-info flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                <FaCalendarCheck size={22} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col xs={12} sm={6} xl={3}>
          <Card className="border-0 shadow-sm rounded-4 h-100 bg-white overflow-hidden" style={{ borderLeft: '5px solid #0d6efd' }}>
            <Card.Body className="p-2 p-sm-3 d-flex flex-row align-items-center justify-content-between text-start gap-2">
              <div className="flex-grow-1 pe-1 overflow-hidden" style={{ minWidth: 0 }}>
                <p className="text-muted text-uppercase fw-bold mb-1 text-nowrap" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }} title="My Tasks">My Tasks</p>
                <h3 className="fw-bold text-dark mb-1 text-nowrap">{stats?.pendingTasks || 0}</h3>
                <div className="text-primary fw-semibold text-nowrap" style={{ fontSize: '0.75rem' }} title="Pending completion">Pending completion</div>
              </div>
              <div className="bg-primary bg-opacity-10 rounded-circle text-primary flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                <FaTasks size={22} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} xl={3}>
          <Card className="border-0 shadow-sm rounded-4 h-100 bg-white overflow-hidden" style={{ borderLeft: '5px solid #198754' }}>
            <Card.Body className="p-2 p-sm-3 d-flex flex-row align-items-center justify-content-between text-start gap-2">
              <div className="flex-grow-1 pe-1 overflow-hidden" style={{ minWidth: 0 }}>
                <p className="text-muted text-uppercase fw-bold mb-1 text-nowrap" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }} title="Completed Work">Completed Work</p>
                <h3 className="fw-bold text-dark mb-1 text-nowrap">{stats?.completedTasks || 0}</h3>
                <div className="text-success fw-semibold text-nowrap" style={{ fontSize: '0.75rem' }} title="Tasks done">Tasks done</div>
              </div>
              <div className="bg-success bg-opacity-10 rounded-circle text-success flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                <FaCheckCircle size={22} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} xl={3}>
          <Card className="border-0 shadow-sm rounded-4 h-100 bg-white overflow-hidden" style={{ borderLeft: '5px solid #ffc107' }}>
            <Card.Body className="p-2 p-sm-3 d-flex flex-row align-items-center justify-content-between text-start gap-2">
              <div className="flex-grow-1 pe-1 overflow-hidden" style={{ minWidth: 0 }}>
                <p className="text-muted text-uppercase fw-bold mb-1 text-nowrap" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }} title="Leave Requests">Leave Requests</p>
                <h3 className="fw-bold text-dark mb-1 text-nowrap">{stats?.pendingLeaves || 0}</h3>
                <div className="text-warning text-dark fw-semibold text-nowrap" style={{ fontSize: '0.75rem' }} title="Awaiting approval">Awaiting approval</div>
              </div>
              <div className="bg-warning bg-opacity-10 rounded-circle text-warning text-dark flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                <FaHourglassHalf size={22} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Action Grid */}
      <h4 className="fw-bold text-dark mb-4 border-bottom pb-2">Quick Actions</h4>
      <Row className="g-4 mb-4">
        {quickLinks.map((link, idx) => (
          <Col xs={6} md={4} lg={3} key={idx}>
            <Card 
              className="border-0 shadow-sm rounded-4 hover-effect text-center h-100 bg-white"
              style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
              onClick={() => navigate(link.path)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.classList.add('shadow-lg');
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.classList.remove('shadow-lg');
              }}
            >
              <Card.Body className="p-4 d-flex flex-column align-items-center justify-content-center">
                <div className={`bg-${link.color} bg-opacity-10 text-${link.color} rounded-circle p-4 mb-3 d-flex align-items-center justify-content-center`} style={{ width: '80px', height: '80px' }}>
                  {link.icon}
                </div>
                <h5 className="fw-bold text-dark mb-2">{link.title}</h5>
                <span className="text-primary small fw-semibold d-flex align-items-center mt-auto">
                  Go to page <FaChevronRight className="ms-1" size={10} />
                </span>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      
      {/* Styles */}
      <style type="text/css">
        {`
          .hover-effect:hover {
            border-color: #0d6efd !important;
          }
        `}
      </style>
    </Container>
  );
};

export default EmployeeDashboard;
