import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Spinner, Alert, Badge } from 'react-bootstrap';
import { FaEdit } from 'react-icons/fa';
import api from '../services/api';

const PerformanceAdmin = () => {
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [show, setShow] = useState(false);
  const [currentPerf, setCurrentPerf] = useState({ id: null, manager_rating: '', feedback: '' });

  const fetchPerformances = async () => {
    try {
      const res = await api.get('/performance/all');
      setPerformances(res.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch performance data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformances();
  }, []);

  const handleClose = () => {
    setShow(false);
    setCurrentPerf({ id: null, manager_rating: '', feedback: '' });
  };

  const handleShow = (perf) => {
    setCurrentPerf({ 
      id: perf.id, 
      manager_rating: perf.manager_rating || '', 
      feedback: perf.feedback || '' 
    });
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/performance/${currentPerf.id}`, {
        manager_rating: currentPerf.manager_rating,
        feedback: currentPerf.feedback
      });
      fetchPerformances();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving review');
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'info';
      case 'On Hold': return 'warning';
      default: return 'secondary';
    }
  };

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Team Performance & Goals</h2>
      </div>

      <Table striped bordered hover responsive className="bg-white shadow-sm">
        <thead className="bg-light">
          <tr>
            <th>Employee</th>
            <th>Goal</th>
            <th>Status</th>
            <th>Self Rating</th>
            <th>Manager Rating</th>
            <th>Review</th>
          </tr>
        </thead>
        <tbody>
          {performances.map((perf) => (
            <tr key={perf.id}>
              <td className="fw-bold">{perf.Employee ? `${perf.Employee.first_name} ${perf.Employee.last_name}` : `ID: ${perf.employee_id}`}</td>
              <td>{perf.goal}</td>
              <td>
                <Badge bg={getStatusBadge(perf.status)}>
                  {perf.status}
                </Badge>
              </td>
              <td>{perf.employee_rating || 'N/A'}</td>
              <td>{perf.manager_rating || 'Pending'}</td>
              <td>
                <Button variant="primary" size="sm" onClick={() => handleShow(perf)}>
                  <FaEdit className="me-1"/> {perf.manager_rating ? 'Edit Review' : 'Provide Review'}
                </Button>
              </td>
            </tr>
          ))}
          {performances.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center text-muted">No records found.</td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal show={show} onHide={handleClose}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>Provide Manager Review</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Manager Rating (1-5)</Form.Label>
              <Form.Control 
                type="number" 
                min="1" max="5"
                required
                value={currentPerf.manager_rating}
                onChange={(e) => setCurrentPerf({ ...currentPerf, manager_rating: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Feedback / Comments</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                required
                value={currentPerf.feedback}
                onChange={(e) => setCurrentPerf({ ...currentPerf, feedback: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit">Submit Review</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PerformanceAdmin;
