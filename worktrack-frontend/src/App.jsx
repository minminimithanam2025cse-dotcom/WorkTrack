import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, getRoleDashboardPath, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Loading from './components/Loading';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Common Pages
import Profile from './pages/common/Profile';
import Notifications from './pages/common/Notifications';

// Admin Module Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Employees from './pages/admin/Employees';
import Managers from './pages/admin/Managers';
import Departments from './pages/admin/Departments';
import Tasks from './pages/admin/Tasks';
import Attendance from './pages/admin/Attendance';
import Leaves from './pages/admin/Leaves';

// Manager Module Pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import MyTeam from './pages/manager/MyTeam';
import AssignTasks from './pages/manager/AssignTasks';
import TeamTaskProgress from './pages/manager/TeamTaskProgress';
import LeaveApprovals from './pages/manager/LeaveApprovals';

// Employee Module Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import MyTasks from './pages/employee/MyTasks';
import MyAttendance from './pages/employee/MyAttendance';
import ApplyLeave from './pages/employee/ApplyLeave';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <Loading message="Checking session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getRoleDashboardPath(user?.role)} replace />;
  }

  return children;
}

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <Loading message="Loading WorkTrack..." />;
  }

  return (
    <Navigate
      to={isAuthenticated ? getRoleDashboardPath(user?.role) : '/login'}
      replace
    />
  );
}

function AuthenticatedLayoutRoute() {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          {/* Public Auth Routes */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <Register />
              </PublicOnlyRoute>
            }
          />

          {/* Common Authenticated Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'manager', 'employee']} />}>
            <Route element={<AuthenticatedLayoutRoute />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/notifications" element={<Notifications />} />
            </Route>
          </Route>

          {/* Admin Module Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AuthenticatedLayoutRoute />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/employees" element={<Employees />} />
              <Route path="/admin/managers" element={<Managers />} />
              <Route path="/admin/departments" element={<Departments />} />
              <Route path="/admin/tasks" element={<Tasks />} />
              <Route path="/admin/attendance" element={<Attendance />} />
              <Route path="/admin/leaves" element={<Leaves />} />
            </Route>
          </Route>

          {/* Manager Module Routes */}
          <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
            <Route element={<AuthenticatedLayoutRoute />}>
              <Route path="/manager/dashboard" element={<ManagerDashboard />} />
              <Route path="/manager/team" element={<MyTeam />} />
              <Route path="/manager/assign-tasks" element={<AssignTasks />} />
              <Route path="/manager/task-progress" element={<TeamTaskProgress />} />
              <Route path="/manager/leave-approvals" element={<LeaveApprovals />} />
            </Route>
          </Route>

          {/* Employee Module Routes */}
          <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
            <Route element={<AuthenticatedLayoutRoute />}>
              <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
              <Route path="/employee/tasks" element={<MyTasks />} />
              <Route path="/employee/attendance" element={<MyAttendance />} />
              <Route path="/employee/apply-leave" element={<ApplyLeave />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
