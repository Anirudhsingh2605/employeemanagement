import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaUsers, FaBuilding, FaCalendarAlt, FaCalendarCheck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    pendingLeaves: 0,
    presentToday: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <Container className="py-4">
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {loading ? (
        <p>Loading statistics...</p>
      ) : (
        <Row className="g-4">
          <Col xs={6} md={3}>
            <Card className="bg-primary text-white shadow h-100 border-0">
              <Card.Body className="d-flex flex-row align-items-center justify-content-between text-start gap-2 p-3">
                <div className="flex-grow-1 pe-2 text-break" style={{ minWidth: 0 }}>
                  <h6 className="text-uppercase fw-bold mb-2">Total Employees</h6>
                  <h3 className="mb-0">{stats.totalEmployees}</h3>
                </div>
                <FaUsers size={40} className="opacity-50" />
              </Card.Body>
            </Card>
          </Col>
          
          <Col xs={6} md={3}>
            <Card className="bg-success text-white shadow h-100 border-0">
              <Card.Body className="d-flex flex-row align-items-center justify-content-between text-start gap-2 p-3">
                <div className="flex-grow-1 pe-2 text-break" style={{ minWidth: 0 }}>
                  <h6 className="text-uppercase fw-bold mb-2">Departments</h6>
                  <h3 className="mb-0">{stats.totalDepartments}</h3>
                </div>
                <FaBuilding size={40} className="opacity-50" />
              </Card.Body>
            </Card>
          </Col>

          <Col xs={6} md={3}>
            <Card className="bg-warning text-dark shadow h-100 border-0">
              <Card.Body className="d-flex flex-row align-items-center justify-content-between text-start gap-2 p-3">
                <div className="flex-grow-1 pe-2 text-break" style={{ minWidth: 0 }}>
                  <h6 className="text-uppercase fw-bold mb-2">Pending Leaves</h6>
                  <h3 className="mb-0">{stats.pendingLeaves}</h3>
                </div>
                <FaCalendarAlt size={40} className="opacity-50" />
              </Card.Body>
            </Card>
          </Col>

          <Col xs={6} md={3}>
            <Card className="bg-info text-white shadow h-100 border-0">
              <Card.Body className="d-flex flex-row align-items-center justify-content-between text-start gap-2 p-3">
                <div className="flex-grow-1 pe-2 text-break" style={{ minWidth: 0 }}>
                  <h6 className="text-uppercase fw-bold mb-2">Present Today</h6>
                  <h3 className="mb-0">{stats.presentToday}</h3>
                </div>
                <FaCalendarCheck size={40} className="opacity-50" />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <div className="mt-5">
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white border-bottom">
            <h5 className="mb-0 text-primary">Quick Actions</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/admin/employees" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaUsers size={30} className="text-primary mb-2" />
                    <h6 className="text-dark mb-0">Manage Employees</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/admin/departments" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaBuilding size={30} className="text-success mb-2" />
                    <h6 className="text-dark mb-0">Manage Departments</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/admin/leaves" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaCalendarAlt size={30} className="text-warning mb-2" />
                    <h6 className="text-dark mb-0">Review Leaves</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/admin/attendance" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaCalendarCheck size={30} className="text-info mb-2" />
                    <h6 className="text-dark mb-0">Daily Attendance</h6>
                  </div>
                </a>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      <div className="mt-4">
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white border-bottom">
            <h5 className="mb-0 text-primary">Create Role Accounts</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col xs={6} md={3} className="text-center mb-3">
                <div 
                  className="p-4 bg-light rounded hover-shadow cursor-pointer border" 
                  onClick={() => navigate('/admin/employees', { state: { action: 'create', role: 'Employee' } })}
                  style={{ cursor: 'pointer' }}
                >
                  <FaUsers size={30} className="text-primary mb-2" />
                  <h6 className="text-dark mb-0">Create Employee</h6>
                </div>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <div 
                  className="p-4 bg-light rounded hover-shadow cursor-pointer border" 
                  onClick={() => navigate('/admin/employees', { state: { action: 'create', role: 'HR Admin' } })}
                  style={{ cursor: 'pointer' }}
                >
                  <FaUsers size={30} className="text-info mb-2" />
                  <h6 className="text-dark mb-0">Create HR Admin</h6>
                </div>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <div 
                  className="p-4 bg-light rounded hover-shadow cursor-pointer border" 
                  onClick={() => navigate('/admin/employees', { state: { action: 'create', role: 'Finance' } })}
                  style={{ cursor: 'pointer' }}
                >
                  <FaUsers size={30} className="text-success mb-2" />
                  <h6 className="text-dark mb-0">Create Finance</h6>
                </div>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <div 
                  className="p-4 bg-light rounded hover-shadow cursor-pointer border" 
                  onClick={() => navigate('/admin/employees', { state: { action: 'create', role: 'Recruiter' } })}
                  style={{ cursor: 'pointer' }}
                >
                  <FaUsers size={30} className="text-warning mb-2" />
                  <h6 className="text-dark mb-0">Create Recruiter</h6>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
};

export default AdminDashboard;
