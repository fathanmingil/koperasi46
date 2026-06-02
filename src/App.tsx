import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext.js';
import Layout from './components/Layout.js';
import Login from './pages/Login.js';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.js';
import AdminProducts from './pages/admin/AdminProducts.js';
import AdminUsers from './pages/admin/AdminUsers.js';
import AdminReports from './pages/admin/AdminReports.js';
import AdminLoans from './pages/admin/AdminLoans.js';

// Bendahara Pages
import BendaharaDashboard from './pages/bendahara/BendaharaDashboard.js';
import BendaharaFinance from './pages/bendahara/BendaharaFinance.js';
import BendaharaStock from './pages/bendahara/BendaharaStock.js';

// Guru Pages
import GuruDashboard from './pages/guru/GuruDashboard.js';
import GuruProducts from './pages/guru/GuruProducts.js';
import GuruInvest from './pages/guru/GuruInvest.js';
import GuruPinjam from './pages/guru/GuruPinjam.js';
import GuruHistory from './pages/guru/GuruHistory.js';

// Dynamic Core Pathway Router Redirection component
function RootRedirect() {
  const { user, isInitialized } = useApp();

  if (!isInitialized) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin h-8 w-8 border-4 border-black border-t-transparent rounded-full shadow-sm" />
          <p className="text-xs font-semibold text-slate-400 font-sans tracking-wide">Mengawasi Transaksi...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on user role authorization
  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'bendahara':
      return <Navigate to="/bendahara/dashboard" replace />;
    case 'guru':
    case 'ketua':
      return <Navigate to="/guru/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

// Pathway Auth Checker Component to prevent cross-role illegal accesses
interface RoleRouteProps {
  children: React.ReactElement;
  allowedRoles: ('admin' | 'bendahara' | 'guru' | 'ketua')[];
}

function RoleProtectedRoute({ children, allowedRoles }: RoleRouteProps) {
  const { user } = useApp();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Cross role intrusion prevention -> Send them to their appropriate dashboard instead
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin/dashboard" replace />;
      case 'bendahara':
        return <Navigate to="/bendahara/dashboard" replace />;
      case 'guru':
      case 'ketua':
        return <Navigate to="/guru/dashboard" replace />;
    }
  }

  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public pathway */}
          <Route path="/login" element={<Login />} />

          {/* Secure authenticated pathways */}
          <Route path="/" element={<Layout />}>
            {/* Root redirector based on Role */}
            <Route index element={<RootRedirect />} />

            {/* Admin paths group */}
            <Route
              path="admin/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="admin/products"
              element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminProducts />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="admin/users"
              element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminUsers />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="admin/loans"
              element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminLoans />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="admin/reports"
              element={
                <RoleProtectedRoute allowedRoles={['admin', 'bendahara']}>
                  <AdminReports />
                </RoleProtectedRoute>
              }
            />

            {/* Bendahara paths group */}
            <Route
              path="bendahara/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['bendahara']}>
                  <BendaharaDashboard />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="bendahara/finance"
              element={
                <RoleProtectedRoute allowedRoles={['bendahara']}>
                  <BendaharaFinance />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="bendahara/stock"
              element={
                <RoleProtectedRoute allowedRoles={['bendahara']}>
                  <BendaharaStock />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="bendahara/reports"
              element={
                <RoleProtectedRoute allowedRoles={['bendahara']}>
                  <AdminReports />
                </RoleProtectedRoute>
              }
            />

            {/* Guru path groups */}
            <Route
              path="guru/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['guru', 'ketua']}>
                  <GuruDashboard />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="guru/products"
              element={
                <RoleProtectedRoute allowedRoles={['guru', 'ketua']}>
                  <GuruProducts />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="guru/invest"
              element={
                <RoleProtectedRoute allowedRoles={['guru', 'ketua']}>
                  <GuruInvest />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="guru/pinjam"
              element={
                <RoleProtectedRoute allowedRoles={['guru', 'ketua']}>
                  <GuruPinjam />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="guru/history"
              element={
                <RoleProtectedRoute allowedRoles={['guru', 'ketua']}>
                  <GuruHistory />
                </RoleProtectedRoute>
              }
            />
          </Route>

          {/* Wildcard Fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
