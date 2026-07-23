import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaSearch, FaFileAlt } from 'react-icons/fa';

const AuditorDashboard = () => {
  return (
    <Container className="py-4">
      <h2 className="mb-4 text-primary fw-bold">Auditor Dashboard</h2>
      <Row className="g-4 mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0 bg-dark text-white">
            <Card.Body className="d-flex align-items-center justify-content-between p-4">
              <div>
                <h6 className="mb-1 text-uppercase fw-bold">Audit Logs</h6>
                <h3 className="mb-0 fw-bold">0</h3>
              </div>
              <FaSearch size={40} className="opacity-50" />
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 bg-secondary text-white">
            <Card.Body className="d-flex align-items-center justify-content-between p-4">
              <div>
                <h6 className="mb-1 text-uppercase fw-bold">Reports Reviewed</h6>
                <h3 className="mb-0 fw-bold">0</h3>
              </div>
              <FaFileAlt size={40} className="opacity-50" />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Card className="shadow-sm border-0 mt-4">
        <Card.Body className="p-4">
          <h5 className="fw-bold mb-3">Recent System Audits</h5>
          <p className="text-muted">No recent audits found.</p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AuditorDashboard;
