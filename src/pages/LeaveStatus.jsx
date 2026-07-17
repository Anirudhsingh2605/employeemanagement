import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Table, Badge, Button, Alert, Row, Col, Card } from 'react-bootstrap';
import { fetchAllLeaves, fetchEmployeeLeaves, updateLeaveStatus, deleteLeave, clearLeaveMessages } from '../redux/slices/leaveSlice';

const LeaveStatus = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { records, loading, error, successMessage } = useSelector(state => state.leave);

  useEffect(() => {
    if (user.role === 'Employee') {
      const empId = user.employeeDetails?.id;
      if (empId) {
        dispatch(fetchEmployeeLeaves(empId));
      }
    } else {
      dispatch(fetchAllLeaves());
    }
  }, [dispatch, user]);

  const handleUpdateStatus = (id, status) => {
    dispatch(updateLeaveStatus({ id, data: { status, admin_remarks: '' } }));
  };

  const calculateUsedLeaves = () => {
    if (user.role !== 'Employee') return 0;
    const currentYear = new Date().getFullYear();
    let usedDays = 0;
    
    records.forEach(leave => {
      if (leave.status === 'Approved') {
        const start = new Date(leave.start_date);
        const end = new Date(leave.end_date);
        if (start.getFullYear() === currentYear || end.getFullYear() === currentYear) {
           const timeDiff = end.getTime() - start.getTime();
           const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
           usedDays += daysDiff;
        }
      }
    });
    return usedDays;
  };

  const totalLeaves = user?.employeeDetails?.total_leaves || 12;
  const usedLeaves = calculateUsedLeaves();
  const remainingLeaves = totalLeaves - usedLeaves;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>{user.role === 'Employee' ? 'My Leave Applications' : 'Manage Leaves'}</h2>
        {user.role === 'Employee' && (
          <Button variant="primary" onClick={() => navigate('/employee/apply-leave')}>
            Apply for Leave
          </Button>
        )}
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      {user.role === 'Employee' && (
        <Row className="mb-4">
          <Col xs={6} md={4}>
            <Card className="text-center shadow-sm border-0 border-start border-primary border-5">
              <Card.Body>
                <h6 className="text-muted text-uppercase mb-1">Total Annual Leaves</h6>
                <h3 className="fw-bold mb-0 text-primary">{totalLeaves}</h3>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={4}>
            <Card className="text-center shadow-sm border-0 border-start border-success border-5">
              <Card.Body>
                <h6 className="text-muted text-uppercase mb-1">Leaves Taken (Used)</h6>
                <h3 className="fw-bold mb-0 text-success">{usedLeaves}</h3>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={4}>
            <Card className="text-center shadow-sm border-0 border-start border-warning border-5">
              <Card.Body>
                <h6 className="text-muted text-uppercase mb-1">Remaining Balance</h6>
                <h3 className={`fw-bold mb-0 text-${remainingLeaves < 0 ? 'danger' : 'warning'}`}>{remainingLeaves}</h3>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {loading ? <p>Loading leaves...</p> : (
        <Table striped bordered hover responsive className="mt-3">
          <thead className="table-dark">
            <tr>
              {user.role !== 'Employee' && <th>Employee</th>}
              <th>Leave Type</th>
              <th>Duration</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map(leave => (
              <tr key={leave.id}>
                {user.role !== 'Employee' && (
                  <td>{leave.Employee ? `${leave.Employee.first_name} ${leave.Employee.last_name}` : `ID: ${leave.employee_id}`}</td>
                )}
                <td>{leave.leave_type}</td>
                <td>{leave.start_date} to {leave.end_date}</td>
                <td>{leave.reason}</td>
                <td>
                  <Badge bg={leave.status === 'Approved' ? 'success' : leave.status === 'Rejected' ? 'danger' : 'warning'}>
                    {leave.status}
                  </Badge>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    {user.role !== 'Employee' && leave.status === 'Pending' && (
                      <>
                        <Button size="sm" variant="success" onClick={() => handleUpdateStatus(leave.id, 'Approved')}>Approve</Button>
                        <Button size="sm" variant="warning" onClick={() => handleUpdateStatus(leave.id, 'Rejected')}>Reject</Button>
                      </>
                    )}
                    <Button 
                      size="sm" 
                      variant="danger" 
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this leave application?')) {
                          dispatch(deleteLeave(leave.id));
                          setTimeout(() => dispatch(clearLeaveMessages()), 3000);
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={user.role !== 'Employee' ? 6 : 5} className="text-center">No leave records found.</td></tr>
            )}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default LeaveStatus;
