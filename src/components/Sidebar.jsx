import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Nav, Offcanvas } from 'react-bootstrap';
import { FaHome, FaUsers, FaBuilding, FaCalendarCheck, FaMoneyBillWave, FaTasks, FaBullhorn, FaCalendarAlt, FaFileAlt, FaSearch } from 'react-icons/fa';

const Sidebar = ({ isMobile, showMobile, onHideMobile }) => {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) return null;

  const role = user.role;
  let basePath = 'admin';
  if (role === 'HR Admin') basePath = 'hr-admin';
  else if (role === 'Finance') basePath = 'finance';
  else if (role === 'Manager') basePath = 'manager';
  else if (role === 'Recruiter') basePath = 'recruiter';
  else if (role === 'Auditor') basePath = 'auditor';
  else if (role === 'Employee') basePath = 'employee';

  const renderNavLinks = () => {
    switch (role) {
      case 'Super Admin':
      case 'Admin':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/employees`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaUsers className="me-2"/> Employees</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/documents`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaFileAlt className="me-2"/> Documents</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/departments`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaBuilding className="me-2"/> Departments</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/attendance`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarCheck className="me-2"/> Attendance</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/leaves`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Leave</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/salary`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaMoneyBillWave className="me-2"/> Salary</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/tasks`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaTasks className="me-2"/> Tasks</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/announcements`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaBullhorn className="me-2"/> Announcements</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/holidays`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Holidays</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/performance`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaTasks className="me-2"/> Performance</NavLink></Nav.Item>
          </>
        );
      case 'HR Admin':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/attendance`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarCheck className="me-2"/> Approve Attendance</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/leaves`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Approve Leave</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/salary`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaMoneyBillWave className="me-2"/> Generate Payroll</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/holidays`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Manage Holidays</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/employees`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaUsers className="me-2"/> Employee Onboarding</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/exit-process`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaUsers className="me-2"/> Exit Process</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/reports`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaFileAlt className="me-2"/> Reports and Analytics</NavLink></Nav.Item>
          </>
        );
      case 'Finance':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/salary`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaMoneyBillWave className="me-2"/> Salary & Payroll</NavLink></Nav.Item>
          </>
        );
      case 'Manager':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/leaves`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Leave Approvals</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/performance`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaTasks className="me-2"/> Team Performance</NavLink></Nav.Item>
          </>
        );
      case 'Recruiter':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/employees`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaUsers className="me-2"/> Employee Directory</NavLink></Nav.Item>
          </>
        );
      case 'Auditor':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/reports`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaFileAlt className="me-2"/> System Reports</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/logs`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaSearch className="me-2"/> Audit Logs</NavLink></Nav.Item>
          </>
        );
      case 'Employee':
        return (
          <>
            <Nav.Item><NavLink to={`/${basePath}/attendance`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarCheck className="me-2"/> Attendance</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/apply-leave`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Apply Leave</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/leave-status`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaCalendarAlt className="me-2"/> Leave Status</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/salary-slip`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaMoneyBillWave className="me-2"/> Payslips</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/form16`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaFileAlt className="me-2"/> Form 16</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/documents`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaFileAlt className="me-2"/> Documents</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/tasks`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaTasks className="me-2"/> Tasks</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/goals`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaBullhorn className="me-2"/> Goals</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/notifications`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaBullhorn className="me-2"/> Notifications</NavLink></Nav.Item>
            <Nav.Item><NavLink to={`/${basePath}/profile`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}><FaUsers className="me-2"/> Profile</NavLink></Nav.Item>
          </>
        );
      default:
        return null;
    }
  };

  const NavItems = () => (
    <>
      <h4 className="text-center mb-4 text-primary fw-bold">EMS Portal</h4>
      <Nav className="flex-column gap-2" onClick={isMobile ? onHideMobile : undefined}>
        <Nav.Item>
          <NavLink to={`/${basePath}/dashboard`} className={({ isActive }) => `nav-link text-white d-flex align-items-center py-2 px-3 ${isActive ? 'bg-primary rounded' : ''}`}>
            <FaHome className="me-2"/> {role === 'Employee' ? 'My Dashboard' : 'Dashboard'}
          </NavLink>
        </Nav.Item>
        {renderNavLinks()}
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
