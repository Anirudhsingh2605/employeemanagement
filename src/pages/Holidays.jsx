import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Spinner, Alert, Badge } from 'react-bootstrap';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../services/api';
import { useSelector } from 'react-redux';

const Holidays = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useSelector((state) => state.auth);
  const isManager = user?.role === 'Super Admin' || user?.role === 'Admin' || user?.role === 'HR';

  // Modal State
  const [show, setShow] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentHoliday, setCurrentHoliday] = useState({ id: null, name: '', date: '', type: 'Public', description: '' });

  const fetchHolidays = async () => {
    try {
      const res = await api.get('/holidays');
      setHolidays(res.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch holidays');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleClose = () => {
    setShow(false);
    setIsEditing(false);
    setCurrentHoliday({ id: null, name: '', date: '', type: 'Public', description: '' });
  };

  const handleShow = (holiday = null) => {
    if (holiday) {
      setIsEditing(true);
      setCurrentHoliday(holiday);
    }
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/holidays/${currentHoliday.id}`, currentHoliday);
      } else {
        await api.post('/holidays', currentHoliday);
      }
      fetchHolidays();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving holiday');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this holiday?')) {
      try {
        await api.delete(`/holidays/${id}`);
        fetchHolidays();
      } catch (err) {
        alert('Error deleting holiday');
      }
    }
  };

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Holiday Calendar</h2>
        {isManager && (
          <Button variant="primary" onClick={() => handleShow()}>
            <FaPlus className="me-2" /> Add Holiday
          </Button>
        )}
      </div>

      <Table striped bordered hover responsive className="bg-white shadow-sm">
        <thead className="bg-light">
          <tr>
            <th>Date</th>
            <th>Name</th>
            <th>Type</th>
            <th>Description</th>
            {isManager && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {holidays.map((holiday) => (
            <tr key={holiday.id}>
              <td className="fw-bold">{new Date(holiday.date).toLocaleDateString()}</td>
              <td>{holiday.name}</td>
              <td>
                <Badge bg={holiday.type === 'Public' ? 'success' : holiday.type === 'Company' ? 'primary' : 'warning'}>
                  {holiday.type}
                </Badge>
              </td>
              <td>{holiday.description}</td>
              {isManager && (
                <td>
                  <Button variant="warning" size="sm" className="me-2" onClick={() => handleShow(holiday)}>
                    <FaEdit />
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(holiday.id)}>
                    <FaTrash />
                  </Button>
                </td>
              )}
            </tr>
          ))}
          {holidays.length === 0 && (
            <tr>
              <td colSpan={isManager ? "5" : "4"} className="text-center text-muted">No holidays found.</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Add/Edit Modal */}
      <Modal show={show} onHide={handleClose}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? 'Edit Holiday' : 'Add Holiday'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Holiday Name</Form.Label>
              <Form.Control 
                type="text" 
                required 
                value={currentHoliday.name}
                onChange={(e) => setCurrentHoliday({ ...currentHoliday, name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control 
                type="date" 
                required 
                value={currentHoliday.date}
                onChange={(e) => setCurrentHoliday({ ...currentHoliday, date: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select 
                value={currentHoliday.type}
                onChange={(e) => setCurrentHoliday({ ...currentHoliday, type: e.target.value })}
              >
                <option value="Public">Public</option>
                <option value="Restricted">Restricted</option>
                <option value="Company">Company</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description (Optional)</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={2} 
                value={currentHoliday.description || ''}
                onChange={(e) => setCurrentHoliday({ ...currentHoliday, description: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit">{isEditing ? 'Update' : 'Save'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Holidays;
