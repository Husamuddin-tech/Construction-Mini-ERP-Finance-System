import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Insights from './pages/Insights';

// Finance Pages
import GeneralLedger from './pages/finance/GeneralLedger';
import Invoices from './pages/finance/Invoices';
import Vendors from './pages/finance/Vendors';
import Customers from './pages/finance/Customers';

// Admin Pages
import UserManagement from './pages/admin/UserManagement';
import AuditLogs from './pages/admin/AuditLogs';


// 🔹 Reusable Loading Screen (Dark Theme)
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-gray-400 text-sm">Loading...</p>
    </div>
  </div>
);


// 🔐 Protected Route
const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};


// 🌐 Public Route
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};


// 🚀 Routes
function AppRoutes() {
  return (
    <Routes>

      {/* Public */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />


      {/* Protected */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />

      <Route path="/projects" element={
        <ProtectedRoute>
          <Projects />
        </ProtectedRoute>
      } />

      <Route path="/insights" element={
        <ProtectedRoute>
          <Insights />
        </ProtectedRoute>
      } />


      {/* Finance */}
      <Route path="/finance/ledger" element={
        <ProtectedRoute roles={['Admin', 'Finance Manager']}>
          <GeneralLedger />
        </ProtectedRoute>
      } />

      <Route path="/finance/invoices" element={
        <ProtectedRoute roles={['Admin', 'Finance Manager']}>
          <Invoices />
        </ProtectedRoute>
      } />

      <Route path="/finance/vendors" element={
        <ProtectedRoute roles={['Admin', 'Finance Manager']}>
          <Vendors />
        </ProtectedRoute>
      } />

      <Route path="/finance/customers" element={
        <ProtectedRoute roles={['Admin', 'Finance Manager']}>
          <Customers />
        </ProtectedRoute>
      } />


      {/* Admin */}
      <Route path="/admin/users" element={
        <ProtectedRoute roles={['Admin']}>
          <UserManagement />
        </ProtectedRoute>
      } />

      <Route path="/admin/audit" element={
        <ProtectedRoute roles={['Admin']}>
          <AuditLogs />
        </ProtectedRoute>
      } />


      {/* Root Redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />


      {/* 404 Page (Dark UI) */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-center px-4">
          <div>
            <h1 className="text-7xl font-bold text-gray-700">404</h1>
            <p className="text-lg text-gray-400 mt-4">Page not found</p>

            <a
              href="/dashboard"
              className="inline-block mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition duration-200"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      } />

    </Routes>
  );
}


// 🌙 Main App
function App() {
  return (
    <AuthProvider>
      <div className="bg-[#0f172a] text-white min-h-screen">
        <Router>
          <AppRoutes />
        </Router>
      </div>
    </AuthProvider>
  );
}

export default App;