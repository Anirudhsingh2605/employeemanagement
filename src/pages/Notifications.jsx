import React, { useEffect } from 'react';
import { Container, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { FaBell, FaTrash, FaTasks, FaMoneyBillWave, FaCalendarCheck, FaInfoCircle } from 'react-icons/fa';
import { fetchNotifications, deleteNotification, clearNotificationMessages, markAllNotificationsAsRead } from '../redux/slices/notificationSlice';

const Notifications = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { notifications, loading, error, successMessage } = useSelector(state => state.notification);

  useEffect(() => {
    if (user.role === 'Employee') {
      const empId = user.employeeDetails?.id || user.id;
      dispatch(fetchNotifications(empId));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (successMessage || error) {
      setTimeout(() => dispatch(clearNotificationMessages()), 3000);
    }
  }, [successMessage, error, dispatch]);

  useEffect(() => {
    const hasUnread = notifications?.some(n => !n.is_read);
    if (hasUnread && user.role === 'Employee') {
       const empId = user.employeeDetails?.id || user.id;
       dispatch(markAllNotificationsAsRead(empId));
    }
  }, [notifications, dispatch, user]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to completely delete this notification?')) {
      dispatch(deleteNotification(id));
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'Task': return <FaTasks className="text-primary fs-4" />;
      case 'Leave': return <FaCalendarCheck className="text-success fs-4" />;
      case 'Salary': return <FaMoneyBillWave className="text-warning fs-4" />;
      case 'System':
      default: return <FaInfoCircle className="text-info fs-4" />;
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case 'Task': return 'primary';
      case 'Leave': return 'success';
      case 'Salary': return 'warning text-dark';
      case 'System':
      default: return 'info text-dark';
    }
  };

  const formatDateTime = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Container fluid className="py-4 max-w-4xl mx-auto">
      <div className="d-flex align-items-center mb-4 pb-2 border-bottom">
        <FaBell className="text-primary fs-3 me-3 mb-1" />
        <h2 className="text-primary fw-bold mb-0">Notifications</h2>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <div className="notification-list">
        {loading && notifications.length === 0 ? (
          <div className="text-center p-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading your notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <Card className="border-0 shadow-sm text-center p-5 bg-light rounded-4 mt-3">
            <FaBell size={48} className="text-muted mb-3 mx-auto opacity-50" />
            <h4 className="text-muted">All Caught Up!</h4>
            <p className="text-muted mb-0">You have no new notifications.</p>
          </Card>
        ) : (
          notifications.map(notif => (
            <Card key={notif.id} className="mb-3 border-0 shadow-sm hover-elevate">
              <Card.Body className="p-3 p-md-4">
                <div className="d-flex align-items-start">
                  <div className="me-4 mt-1 bg-light rounded-circle p-3 d-none d-sm-block">
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="flex-grow-1 text-start">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <Badge bg={getBadgeColor(notif.type).split(' ')[0]} className={`px-3 py-1 rounded-pill ${getBadgeColor(notif.type).includes('text-dark') ? 'text-dark' : ''}`}>
                        {notif.type}
                      </Badge>
                      <small className="text-muted fw-semibold">{formatDateTime(notif.createdAt)}</small>
                    </div>
                    <p className="mb-0 fs-6 text-dark fw-medium mt-1" style={{ whiteSpace: 'pre-line', textAlign: 'left' }}>{notif.message}</p>
                  </div>
                  <div className="ms-3 ps-3 border-start">
                    <Button 
                      variant="outline-danger" 
                      className="border-0 rounded-circle p-2"
                      title="Delete permanently"
                      onClick={() => handleDelete(notif.id)}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))
        )}
      </div>

      <style type="text/css">
        {`
          .max-w-4xl {
            max-width: 900px;
          }
          .hover-elevate {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
          }
          .hover-elevate:hover {
            transform: translateY(-2px);
            box-shadow: 0 .5rem 1rem rgba(0,0,0,.1) !important;
          }
        `}
      </style>
    </Container>
  );
};

export default Notifications;
