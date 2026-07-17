import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import MainLayout from './layouts/MainLayout';
import Departments from './pages/Departments';
import Employees from './pages/Employees';

import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import HRDashboard from './pages/HRDashboard';
import Holidays from './pages/Holidays';
import MyGoals from './pages/MyGoals';
import PerformanceAdmin from './pages/PerformanceAdmin';

import Attendance from './pages/Attendance';
import ApplyLeave from './pages/ApplyLeave';
import LeaveStatus from './pages/LeaveStatus';
import Salary from './pages/Salary';
import SalarySlip from './pages/SalarySlip';
import Tasks from './pages/Tasks';
import Announcements from './pages/Announcements';
import Notifications from './pages/Notifications';
import Documents from './pages/Documents';
import AdminDocuments from './pages/AdminDocuments';

import EmployeeProfile from './pages/EmployeeProfile';

// Placeholder components for Phase 3
const Placeholder = ({ title }) => <div><h3 className="mb-4 text-primary fw-bold">{title}</h3><p>This page is currently under construction.</p></div>;

const App = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Protect routes based on role
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
    return children;
  };

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
      <Route path="/admin-login" element={!isAuthenticated ? <AdminLogin /> : <Navigate to={user?.role === 'HR' ? '/hr/dashboard' : user?.role === 'Employee' ? '/employee/dashboard' : '/admin/dashboard'} />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
      <Route path="/forgot-password" element={!isAuthenticated ? <ForgotPassword /> : <Navigate to="/" />} />
      
      {/* Protected Routes */}
      <Route 
        path="/admin/*" 
        element={
          <ProtectedRoute allowedRoles={['Super Admin', 'Admin']}>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="departments" element={<MainLayout><Departments /></MainLayout>} />
              <Route path="employees" element={<MainLayout><Employees /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="leaves" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary" element={<MainLayout><Salary /></MainLayout>} />
              <Route path="tasks" element={<MainLayout><Tasks /></MainLayout>} />
              <Route path="announcements" element={<MainLayout><Announcements /></MainLayout>} />
              <Route path="documents" element={<MainLayout><AdminDocuments /></MainLayout>} />
              <Route path="holidays" element={<MainLayout><Holidays /></MainLayout>} />
              <Route path="performance" element={<MainLayout><PerformanceAdmin /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/hr/*" 
        element={
          <ProtectedRoute allowedRoles={['HR', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><HRDashboard /></MainLayout>} />
              <Route path="departments" element={<MainLayout><Departments /></MainLayout>} />
              <Route path="employees" element={<MainLayout><Employees /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="leaves" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary" element={<MainLayout><Salary /></MainLayout>} />
              <Route path="tasks" element={<MainLayout><Tasks /></MainLayout>} />
              <Route path="announcements" element={<MainLayout><Announcements /></MainLayout>} />
              <Route path="documents" element={<MainLayout><AdminDocuments /></MainLayout>} />
              <Route path="holidays" element={<MainLayout><Holidays /></MainLayout>} />
              <Route path="performance" element={<MainLayout><PerformanceAdmin /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/employee/*" 
        element={
          <ProtectedRoute allowedRoles={['Employee']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><EmployeeDashboard /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="apply-leave" element={<MainLayout><ApplyLeave /></MainLayout>} />
              <Route path="leave-status" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary-slip" element={<MainLayout><SalarySlip /></MainLayout>} />
              <Route path="profile" element={<MainLayout><EmployeeProfile /></MainLayout>} />
              <Route path="documents" element={<MainLayout><Documents /></MainLayout>} />
              <Route path="tasks" element={<MainLayout><Tasks /></MainLayout>} />
              <Route path="announcements" element={<MainLayout><Announcements /></MainLayout>} />
              <Route path="notifications" element={<MainLayout><Notifications /></MainLayout>} />
              <Route path="holidays" element={<MainLayout><Holidays /></MainLayout>} />
              <Route path="goals" element={<MainLayout><MyGoals /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />

      {/* Default Redirect */}
      <Route 
        path="/" 
        element={
          isAuthenticated 
            ? <Navigate to={user?.role === 'HR' ? '/hr/dashboard' : user?.role === 'Employee' ? '/employee/dashboard' : '/admin/dashboard'} />
            : <Navigate to="/login" />
        } 
      />
    </Routes>
  );
};

export default App;
