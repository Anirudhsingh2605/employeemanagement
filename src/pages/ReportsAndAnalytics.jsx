import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { FaFileAlt, FaUsers, FaUserCheck, FaUmbrellaBeach, FaDoorOpen } from 'react-icons/fa';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Doughnut, Bar } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const ReportsAndAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reports/dashboard');
      setData(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load reports data');
      setLoading(false);
    }
  };

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger" className="m-4">{error}</Alert>;
  if (!data) return null;

  // Chart Data Configurations
  const attendanceChart = {
    labels: ['Present', 'Absent', 'Unmarked'],
    datasets: [{
      data: [data.attendance.present, data.attendance.absent, data.attendance.unmarked],
      backgroundColor: ['#28a745', '#dc3545', '#6c757d'],
      borderWidth: 0,
    }]
  };

  const leaveChart = {
    labels: ['Pending', 'Approved', 'Rejected'],
    datasets: [{
      label: 'Leave Requests',
      data: [data.leaves.pending, data.leaves.approved, data.leaves.rejected],
      backgroundColor: ['#ffc107', '#28a745', '#dc3545'],
      borderRadius: 5,
    }]
  };

  const deptChart = {
    labels: data.departments.map(d => d.name),
    datasets: [{
      data: data.departments.map(d => d.count),
      backgroundColor: ['#007bff', '#6610f2', '#6f42c1', '#e83e8c', '#fd7e14', '#20c997'],
      borderWidth: 2,
      borderColor: '#ffffff',
    }]
  };

  return (
    <Container fluid className="py-4 bg-light min-vh-100">
      <h2 className="text-primary fw-bold mb-4">
        <FaFileAlt className="me-2" /> Reports & Analytics
      </h2>
      
      {/* Metrics Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow-sm border-0 border-start border-primary border-4 h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                <FaUsers className="text-primary fs-3" />
              </div>
              <div>
                <h6 className="text-muted mb-1">Total Employees</h6>
                <h3 className="mb-0 fw-bold">{data.totalEmployees}</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow-sm border-0 border-start border-success border-4 h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                <FaUserCheck className="text-success fs-3" />
              </div>
              <div>
                <h6 className="text-muted mb-1">Present Today</h6>
                <h3 className="mb-0 fw-bold">{data.attendance.present}</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow-sm border-0 border-start border-warning border-4 h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-warning bg-opacity-10 p-3 rounded-circle me-3">
                <FaUmbrellaBeach className="text-warning fs-3" />
              </div>
              <div>
                <h6 className="text-muted mb-1">Pending Leaves</h6>
                <h3 className="mb-0 fw-bold">{data.leaves.pending}</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow-sm border-0 border-start border-danger border-4 h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-danger bg-opacity-10 p-3 rounded-circle me-3">
                <FaDoorOpen className="text-danger fs-3" />
              </div>
              <div>
                <h6 className="text-muted mb-1">Active Exits</h6>
                <h3 className="mb-0 fw-bold">{data.exitProcesses}</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row>
        <Col lg={4} md={6} className="mb-4">
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <h5 className="fw-bold mb-4">Attendance Overview (Today)</h5>
              <div style={{ height: '300px' }} className="d-flex justify-content-center">
                <Pie data={attendanceChart} options={{ maintainAspectRatio: false }} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4} md={6} className="mb-4">
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <h5 className="fw-bold mb-4">Department Distribution</h5>
              <div style={{ height: '300px' }} className="d-flex justify-content-center">
                {data.departments.length > 0 ? (
                  <Doughnut data={deptChart} options={{ maintainAspectRatio: false, cutout: '70%' }} />
                ) : (
                  <p className="text-muted align-self-center">No department data</p>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} md={12} className="mb-4">
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <h5 className="fw-bold mb-4">Leave Requests Status</h5>
              <div style={{ height: '300px' }}>
                <Bar 
                  data={leaveChart} 
                  options={{ 
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                  }} 
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ReportsAndAnalytics;
