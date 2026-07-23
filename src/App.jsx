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
import FinanceDashboard from './pages/FinanceDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AuditorDashboard from './pages/AuditorDashboard';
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
import Form16 from './pages/Form16';
import ExitProcess from './pages/ExitProcess';
import ReportsAndAnalytics from './pages/ReportsAndAnalytics';

import Payslip from './pages/Payslip';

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

  const getDefaultRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'Super Admin':
      case 'Admin': return '/admin/dashboard';
      case 'HR Admin': return '/hr-admin/dashboard';
      case 'Finance': return '/finance/dashboard';
      case 'Manager': return '/manager/dashboard';
      case 'Recruiter': return '/recruiter/dashboard';
      case 'Auditor': return '/auditor/dashboard';
      case 'Employee': return '/employee/dashboard';
      default: return '/login';
    }
  };

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} />
      <Route path="/admin-login" element={!isAuthenticated ? <AdminLogin /> : <Navigate to={getDefaultRoute()} />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
      <Route path="/forgot-password" element={!isAuthenticated ? <ForgotPassword /> : <Navigate to="/" />} />

      {/* Super Admin & Admin */}
      <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['Super Admin', 'Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><AdminDashboard /></MainLayout>} />
              <Route path="departments" element={<MainLayout><Departments /></MainLayout>} />
              <Route path="employees" element={<MainLayout><Employees /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="leaves" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary" element={<MainLayout><Salary /></MainLayout>} />
              <Route path="payslip/:id" element={<MainLayout><Payslip /></MainLayout>} />
              <Route path="tasks" element={<MainLayout><Tasks /></MainLayout>} />
              <Route path="announcements" element={<MainLayout><Announcements /></MainLayout>} />
              <Route path="documents" element={<MainLayout><AdminDocuments /></MainLayout>} />
              <Route path="holidays" element={<MainLayout><Holidays /></MainLayout>} />
              <Route path="performance" element={<MainLayout><PerformanceAdmin /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />
      
      {/* HR Admin */}
      <Route path="/hr-admin/*" element={
          <ProtectedRoute allowedRoles={['HR Admin', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><HRDashboard /></MainLayout>} />
              <Route path="employees" element={<MainLayout><Employees /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="leaves" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary" element={<MainLayout><Salary /></MainLayout>} />
              <Route path="payslip/:id" element={<MainLayout><Payslip /></MainLayout>} />
              <Route path="holidays" element={<MainLayout><Holidays /></MainLayout>} />
              <Route path="exit-process" element={<MainLayout><ExitProcess /></MainLayout>} />
              <Route path="reports" element={<MainLayout><ReportsAndAnalytics /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />

      {/* Finance */}
      <Route path="/finance/*" element={
          <ProtectedRoute allowedRoles={['Finance', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><FinanceDashboard /></MainLayout>} />
              <Route path="salary" element={<MainLayout><Salary /></MainLayout>} />
              <Route path="payslip/:id" element={<MainLayout><Payslip /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />

      {/* Manager */}
      <Route path="/manager/*" element={
          <ProtectedRoute allowedRoles={['Manager', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><ManagerDashboard /></MainLayout>} />
              <Route path="performance" element={<MainLayout><PerformanceAdmin /></MainLayout>} />
              <Route path="leaves" element={<MainLayout><LeaveStatus /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />

      {/* Recruiter */}
      <Route path="/recruiter/*" element={
          <ProtectedRoute allowedRoles={['Recruiter', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><RecruiterDashboard /></MainLayout>} />
              <Route path="employees" element={<MainLayout><Employees /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />

      {/* Auditor */}
      <Route path="/auditor/*" element={
          <ProtectedRoute allowedRoles={['Auditor', 'Super Admin']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><AuditorDashboard /></MainLayout>} />
            </Routes>
          </ProtectedRoute>
        } 
      />
      
      {/* Employee */}
      <Route path="/employee/*" element={
          <ProtectedRoute allowedRoles={['Employee']}>
            <Routes>
              <Route path="dashboard" element={<MainLayout><EmployeeDashboard /></MainLayout>} />
              <Route path="attendance" element={<MainLayout><Attendance /></MainLayout>} />
              <Route path="apply-leave" element={<MainLayout><ApplyLeave /></MainLayout>} />
              <Route path="leave-status" element={<MainLayout><LeaveStatus /></MainLayout>} />
              <Route path="salary-slip" element={<MainLayout><SalarySlip /></MainLayout>} />
              <Route path="payslip/:id" element={<MainLayout><Payslip /></MainLayout>} />
              <Route path="form16" element={<MainLayout><Form16 /></MainLayout>} />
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
      <Route path="/" element={isAuthenticated ? <Navigate to={getDefaultRoute()} /> : <Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
