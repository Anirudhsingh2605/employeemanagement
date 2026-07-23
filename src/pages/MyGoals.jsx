import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Spinner, Alert, Badge } from 'react-bootstrap';
import { FaEdit, FaPlus } from 'react-icons/fa';
import api from '../services/api';
import { useSelector } from 'react-redux';

const MyGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useSelector((state) => state.auth);

  // Modal State
  const [show, setShow] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentGoal, setCurrentGoal] = useState({ id: null, goal: '', description: '', status: 'Not Started', employee_rating: '' });

  const fetchGoals = async () => {
    try {
      const res = await api.get('/performance/my');
      setGoals(res.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch goals');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleClose = () => {
    setShow(false);
    setIsEditing(false);
    setCurrentGoal({ id: null, goal: '', description: '', status: 'Not Started', employee_rating: '' });
  };

  const handleShow = (goal = null) => {
    if (goal) {
      setIsEditing(true);
      setCurrentGoal(goal);
    }
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/performance/${currentGoal.id}`, currentGoal);
      } else {
        await api.post('/performance', { ...currentGoal, employee_id: user.employee_id });
      }
      fetchGoals();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving goal');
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
        <h2>My Goals & KRA</h2>
        <Button variant="primary" onClick={() => handleShow()}>
          <FaPlus className="me-2" /> Add Goal
        </Button>
      </div>

      <Table striped bordered hover responsive className="bg-white shadow-sm">
        <thead className="bg-light">
          <tr>
            <th>Goal</th>
            <th>Description</th>
            <th>Status</th>
            <th>My Rating (1-5)</th>
            <th>Manager Rating</th>
            <th>Feedback</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(goals || []).map((goal) => (
            <tr key={goal?.id || Math.random()}>
              <td className="fw-bold">{goal?.goal}</td>
              <td>{goal?.description}</td>
              <td>
                <Badge bg={getStatusBadge(goal?.status)}>
                  {goal?.status}
                </Badge>
              </td>
              <td>{goal?.employee_rating || 'N/A'}</td>
              <td>{goal?.manager_rating || 'Pending'}</td>
              <td>{goal?.feedback || 'None'}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleShow(goal)}>
                  <FaEdit /> Update
                </Button>
              </td>
            </tr>
          ))}
          {(!goals || goals.length === 0) && (
            <tr>
              <td colSpan="7" className="text-center text-muted">No goals found.</td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal show={show} onHide={handleClose}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? 'Update Goal' : 'Add New Goal'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Goal Title</Form.Label>
              <Form.Control 
                type="text" 
                required 
                disabled={isEditing && currentGoal.manager_rating} // Disable title edit if reviewed
                value={currentGoal.goal}
                onChange={(e) => setCurrentGoal({ ...currentGoal, goal: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={2} 
                disabled={isEditing && currentGoal.manager_rating}
                value={currentGoal.description || ''}
                onChange={(e) => setCurrentGoal({ ...currentGoal, description: e.target.value })}
              />
            </Form.Group>
            {isEditing && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select 
                    value={currentGoal.status}
                    onChange={(e) => setCurrentGoal({ ...currentGoal, status: e.target.value })}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Self Rating (1-5)</Form.Label>
                  <Form.Control 
                    type="number" 
                    min="1" max="5"
                    value={currentGoal.employee_rating || ''}
                    onChange={(e) => setCurrentGoal({ ...currentGoal, employee_rating: e.target.value })}
                  />
                </Form.Group>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit">{isEditing ? 'Save Updates' : 'Add Goal'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default MyGoals;
