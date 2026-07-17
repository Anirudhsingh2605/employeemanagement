import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Table, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import { fetchAllAttendance, fetchEmployeeAttendance, markAttendance, deleteAttendance, clearAttendanceMessages } from '../redux/slices/attendanceSlice';

const Attendance = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { records, loading, error, successMessage } = useSelector(state => state.attendance);

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('Present');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  useEffect(() => {
    if (user.role === 'Employee') {
      dispatch(fetchEmployeeAttendance(user.id));
    } else {
      dispatch(fetchAllAttendance());
    }
  }, [dispatch, user]);

  const handleMarkAttendance = (e) => {
    e.preventDefault();
    dispatch(markAttendance({ 
      employee_id: user.employeeDetails?.id || user.id, 
      date, 
      status, 
      check_in: checkIn || null, 
      check_out: checkOut || null 
    }));
    setTimeout(() => dispatch(clearAttendanceMessages()), 3000);
  };

  return (
    <Container className="py-4">
      <h2>Attendance Management</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      {user.role === 'Employee' && (
        <Form onSubmit={handleMarkAttendance} className="mb-4 p-3 border rounded bg-light">
          <h5>Mark Today's Attendance</h5>
          <Row className="align-items-end g-3">
            <Col md={2}>
              <Form.Group>
                <Form.Label>Date</Form.Label>
                <Form.Control type="date" value={date} onChange={e => setDate(e.target.value)} required />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Check In Time</Form.Label>
                <Form.Control type="time" value={checkIn} onChange={e => setCheckIn(e.target.value)} required />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Check Out Time</Form.Label>
                <Form.Control type="time" value={checkOut} onChange={e => setCheckOut(e.target.value)} required />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Button type="submit" variant="primary" disabled={loading} className="w-100">
                Save
              </Button>
            </Col>
          </Row>
        </Form>
      )}

      <h4>Attendance Records</h4>
      {loading ? <p>Loading...</p> : (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              {user.role !== 'Employee' && <th>Employee ID</th>}
              {user.role !== 'Employee' && <th>Employee Name</th>}
              <th>Date</th>
              <th>Status</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map(record => (
              <tr key={record.id}>
                {user.role !== 'Employee' && (
                  <>
                    <td><strong>EMP-{record.employee_id.toString().padStart(3, '0')}</strong></td>
                    <td>{record.Employee ? `${record.Employee.first_name} ${record.Employee.last_name}` : 'Unknown'}</td>
                  </>
                )}
                <td>{record.date}</td>
                <td>
                  <span className={`badge bg-${record.status === 'Present' ? 'success' : record.status === 'Absent' ? 'danger' : 'warning'}`}>
                    {record.status}
                  </span>
                </td>
                <td>{record.check_in || '-'}</td>
                <td>{record.check_out || '-'}</td>
                <td>
                  <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={() => {
                      if(window.confirm('Are you sure you want to delete this record?')) {
                        dispatch(deleteAttendance(record.id));
                        setTimeout(() => dispatch(clearAttendanceMessages()), 3000);
                      }
                    }}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={user.role !== 'Employee' ? 7 : 5} className="text-center">No attendance records found.</td></tr>
            )}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Attendance;
