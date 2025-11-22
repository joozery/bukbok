import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import Home from '@/pages/Home';
import SignUp from '@/pages/SignUp';
import Login from '@/pages/Login';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminLayout from '@/pages/admin/AdminLayout';
import GridConfig from '@/pages/admin/GridConfig';
import ImageManagement from '@/pages/admin/ImageManagement';
import OrderHistory from '@/pages/admin/OrderHistory';
import PaymentSettings from '@/pages/admin/PaymentSettings';
import UserManagement from '@/pages/admin/UserManagement';
import AdminManagement from '@/pages/admin/AdminManagement';
import ProtectedAdminRoute from '@/components/ProtectedAdminRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin" element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }>
            <Route path="orders" element={<OrderHistory />} />
            <Route path="grid-config" element={<GridConfig />} />
            <Route path="images" element={<ImageManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="admins" element={<AdminManagement />} />
            <Route path="payment" element={<PaymentSettings />} />
          </Route>
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;