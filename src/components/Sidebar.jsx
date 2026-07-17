import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Nav, Offcanvas } from 'react-bootstrap';
import { FaHome, FaUsers, FaBuilding, FaCalendarCheck, FaMoneyBillWave, FaTasks, FaBullhorn, FaCalendarAlt, FaFileAlt } from 'react-icons/fa';

const Sidebar = ({ isMobile, showMobile, onHideMobile }) => {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) return null;

  const role = user.role;
  const basePath = role === 'HR' ? 'hr' : role === 'Employee' ? 'employee' : 'admin';

  const NavItems = () => (
    <>
      <h4 className="text-center mb-4 text-primary fw-bold">EMS Portal</h4>
      <Nav className="flex-column gap-2">
        {/* Common Dashboard */}
        <Nav.Item>
          <NavLink to={`/${basePath}/dashboard`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
            <FaHome className="me-2"/> Dashboard
          </NavLink>
        </Nav.Item>

        {role === 'Employee' ? (
          <>
            <Nav.Item>
              <NavLink to={`/employee/attendance`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarCheck className="me-2"/> Attendance
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/apply-leave`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarAlt className="me-2"/> Apply Leave
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/leave-status`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarAlt className="me-2"/> Leave Status
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/salary-slip`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaMoneyBillWave className="me-2"/> Salary Slip
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/profile`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaUsers className="me-2"/> Profile
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/documents`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaBuilding className="me-2"/> Documents
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/tasks`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaTasks className="me-2"/> Tasks
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/holidays`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarAlt className="me-2"/> Holidays
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/employee/goals`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaBullhorn className="me-2"/> My Goals
              </NavLink>
            </Nav.Item>
          </>
        ) : (
          <>
            <Nav.Item>
              <NavLink to={`/${basePath}/employees`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaUsers className="me-2"/> Employees
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/documents`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaFileAlt className="me-2"/> Documents
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/departments`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaBuilding className="me-2"/> Departments
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/attendance`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarCheck className="me-2"/> Attendance
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/leaves`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarAlt className="me-2"/> Leave
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/salary`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaMoneyBillWave className="me-2"/> Salary
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/tasks`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaTasks className="me-2"/> Tasks
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/announcements`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaBullhorn className="me-2"/> Announcements
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/holidays`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaCalendarAlt className="me-2"/> Holidays
              </NavLink>
            </Nav.Item>
            <Nav.Item>
              <NavLink to={`/${basePath}/performance`} onClick={isMobile ? onHideMobile : null} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
                <FaTasks className="me-2"/> Performance
              </NavLink>
            </Nav.Item>
          </>
        )}
      </Nav>
    </>
  );

  if (isMobile) {
    return (
      <Offcanvas show={showMobile} onHide={onHideMobile} className="bg-dark text-white" style={{ width: '280px' }}>
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title className="text-primary fw-bold">Menu</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-3">
          <NavItems />
        </Offcanvas.Body>
      </Offcanvas>
    );
  }

  return (
    <div className="sidebar bg-dark text-white p-3" style={{ width: '250px', minHeight: '100vh' }}>
      <NavItems />
    </div>
  );
};

export default Sidebar;
