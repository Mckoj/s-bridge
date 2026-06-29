import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import VerifyEmail from './pages/VerifyEmail';
import ResetPassword from './pages/ResetPassword';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentInternships from './pages/student/StudentInternships';
import StudentApplications from './pages/student/StudentApplications';
import StudentReports from './pages/student/StudentReports';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import PostInternship from './pages/recruiter/PostInternship';
import RecruiterApplications from './pages/recruiter/RecruiterApplications';

// University Pages
import UniversityDashboard from './pages/university/UniversityDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

// Smart redirect based on role
const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const roleMap = {
    STUDENT: '/student/dashboard',
    RECRUITER: '/recruiter/dashboard',
    UNIVERSITY: '/university/dashboard',
    ADMIN: '/admin/dashboard',
  };
  return <Navigate to={roleMap[user.role] || '/login'} replace />;
};

const NotFound = () => (
  <div className="flex h-screen items-center justify-center bg-slate-50 flex-col gap-4">
    <div className="text-6xl font-black text-slate-200">404</div>
    <h1 className="text-xl font-bold text-slate-700">Page Not Found</h1>
    <p className="text-sm text-slate-400">The page you are looking for does not exist.</p>
    <a href="/" className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition">Go Home</a>
  </div>
);

const Unauthorized = () => (
  <div className="flex h-screen items-center justify-center bg-slate-50 flex-col gap-4">
    <div className="text-6xl font-black text-slate-200">403</div>
    <h1 className="text-xl font-bold text-slate-700">Access Denied</h1>
    <p className="text-sm text-slate-400">You do not have permission to access this page.</p>
    <a href="/" className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition">Go to Dashboard</a>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Root redirect */}
          <Route path="/" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="internships" element={<StudentInternships />} />
            <Route path="applications" element={<StudentApplications />} />
            <Route path="reports" element={<StudentReports />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Recruiter Routes */}
          <Route path="/recruiter" element={
            <ProtectedRoute allowedRoles={['RECRUITER']}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<RecruiterDashboard />} />
            <Route path="post-internship" element={<PostInternship />} />
            <Route path="applications" element={<RecruiterApplications />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* University Routes */}
          <Route path="/university" element={
            <ProtectedRoute allowedRoles={['UNIVERSITY']}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<UniversityDashboard />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
