import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaUsers, FaCalendarAlt, FaCalendarCheck, FaChartLine } from 'react-icons/fa';
import api from '../services/api';

const HRDashboard = () => {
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
      <h2 className="mb-4">HR Dashboard</h2>
      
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
                  <h6 className="text-uppercase fw-bold mb-2">Present Today</h6>
                  <h3 className="mb-0">{stats.presentToday}</h3>
                </div>
                <FaCalendarCheck size={40} className="opacity-50" />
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
                  <h6 className="text-uppercase fw-bold mb-2">Avg Performance</h6>
                  <h3 className="mb-0">N/A</h3>
                </div>
                <FaChartLine size={40} className="opacity-50" />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <div className="mt-5">
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white border-bottom">
            <h5 className="mb-0 text-primary">HR Actions</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/hr/employees" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaUsers size={30} className="text-primary mb-2" />
                    <h6 className="text-dark mb-0">Onboarding</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/hr/leaves" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaCalendarAlt size={30} className="text-warning mb-2" />
                    <h6 className="text-dark mb-0">Leave Approvals</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/hr/attendance" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaCalendarCheck size={30} className="text-info mb-2" />
                    <h6 className="text-dark mb-0">Timesheets</h6>
                  </div>
                </a>
              </Col>
              <Col xs={6} md={3} className="text-center mb-3">
                <a href="/hr/holidays" className="text-decoration-none">
                  <div className="p-4 bg-light rounded hover-shadow cursor-pointer border">
                    <FaCalendarAlt size={30} className="text-success mb-2" />
                    <h6 className="text-dark mb-0">Holidays</h6>
                  </div>
                </a>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
};

export default HRDashboard;
