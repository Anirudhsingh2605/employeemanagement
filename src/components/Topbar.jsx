import React, { useEffect } from 'react';
import { Navbar, Container, Nav, Dropdown, Badge, Button } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { fetchNotifications } from '../redux/slices/notificationSlice';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSignOutAlt, FaBell, FaBars } from 'react-icons/fa';

const Topbar = ({ toggleSidebar }) => {
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notification);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'Employee') {
      const empId = user.employeeDetails?.id || user.id;
      dispatch(fetchNotifications(empId));
    }
  }, [dispatch, user]);

  const unseenCount = notifications?.filter(n => !n.is_read).length || 0;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm px-4 mb-4">
      <Container fluid className="px-0">
        <div className="d-flex align-items-center">
          <Button variant="link" className="d-md-none text-dark p-0 me-3" onClick={toggleSidebar}>
            <FaBars size={24} />
          </Button>
          <Navbar.Brand className="fw-bold m-0 fs-6 fs-md-4">
            Welcome, {user?.employeeDetails ? `${user.employeeDetails.first_name} ${user.employeeDetails.last_name}` : user?.email}
          </Navbar.Brand>
        </div>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" className="ms-auto border-0 shadow-none p-0" />
        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end mt-3 mt-lg-0">
          <Nav className="align-items-start align-items-lg-center">
            {user?.role === 'Employee' && (
              <div 
                className="d-flex align-items-center me-3 position-relative" 
                onClick={() => navigate('/employee/notifications')}
                style={{ cursor: 'pointer' }}
                title="Notifications"
              >
                <FaBell size={22} className="text-secondary" />
                {unseenCount > 0 && (
                  <Badge 
                    bg="danger" 
                    pill 
                    className="position-absolute top-0 start-100 translate-middle"
                    style={{ fontSize: '0.65rem' }}
                  >
                    {unseenCount}
                  </Badge>
                )}
              </div>
            )}
            <Dropdown align="end">
              <Dropdown.Toggle variant="light" id="dropdown-basic" className="d-flex align-items-center bg-transparent border-0">
                {user?.employeeDetails?.photo_url ? (
                  <img 
                    src={`http://localhost:5000/${user.employeeDetails.photo_url}`} 
                    alt="Profile" 
                    className="rounded-circle me-2 object-fit-cover shadow-sm"
                    style={{ width: '32px', height: '32px', border: '2px solid #0d6efd' }}
                  />
                ) : (
                  <FaUserCircle size={24} className="me-2 text-secondary" />
                )}
                <span className="fw-medium">{user?.employeeDetails ? user.employeeDetails.first_name : user?.role}</span>
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item onClick={() => {
                  const basePath = user?.role === 'HR' ? 'hr' : user?.role === 'Employee' ? 'employee' : 'admin';
                  navigate(`/${basePath}/profile`);
                }}>
                  Profile
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  <FaSignOutAlt className="me-2" /> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Topbar;
