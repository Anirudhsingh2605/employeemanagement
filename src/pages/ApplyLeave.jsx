import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { applyLeave, clearLeaveMessages } from '../redux/slices/leaveSlice';

const ApplyLeave = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { loading, error, successMessage } = useSelector(state => state.leave);

  const [leaveData, setLeaveData] = useState({
    leave_type: 'Sick Leave',
    start_date: '',
    end_date: '',
    reason: ''
  });

  React.useEffect(() => {
    dispatch(clearLeaveMessages());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(applyLeave({ ...leaveData, employee_id: user.employeeDetails?.id || user.id })).unwrap();
      setLeaveData({ leave_type: 'Sick Leave', start_date: '', end_date: '', reason: '' });
      setTimeout(() => dispatch(clearLeaveMessages()), 4000);
      navigate('/employee/leave-status');
    } catch (err) {
      console.error('Failed to apply for leave:', err);
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: '600px' }}>
      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h4 className="mb-0">Apply for Leave</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Leave Type</Form.Label>
              <Form.Select 
                value={leaveData.leave_type} 
                onChange={e => setLeaveData({...leaveData, leave_type: e.target.value})}
              >
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Paid Leave">Paid Leave</option>
                <option value="Unpaid Leave">Unpaid Leave</option>
              </Form.Select>
            </Form.Group>

            <div className="d-flex gap-3 mb-3">
              <Form.Group className="w-50">
                <Form.Label>Start Date</Form.Label>
                <Form.Control 
                  type="date" 
                  required 
                  value={leaveData.start_date}
                  onChange={e => setLeaveData({...leaveData, start_date: e.target.value})}
                />
              </Form.Group>
              <Form.Group className="w-50">
                <Form.Label>End Date</Form.Label>
                <Form.Control 
                  type="date" 
                  required 
                  value={leaveData.end_date}
                  onChange={e => setLeaveData({...leaveData, end_date: e.target.value})}
                />
              </Form.Group>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                required 
                placeholder="Explain the reason for your leave"
                value={leaveData.reason}
                onChange={e => setLeaveData({...leaveData, reason: e.target.value})}
              />
            </Form.Group>

            <Button variant="primary" type="submit" disabled={loading} className="w-100">
              {loading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ApplyLeave;
