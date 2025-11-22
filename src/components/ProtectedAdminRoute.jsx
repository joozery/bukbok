import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedAdminRoute = ({ children }) => {
  const isAdmin = localStorage.getItem('is_admin') === 'true';
  const user = localStorage.getItem('bukbok_user'); // แก้จาก 'user' เป็น 'bukbok_user'

  // Debug logging
  useEffect(() => {
    console.log('🔐 ProtectedAdminRoute Check:', {
      isAdmin,
      hasUser: !!user,
      canAccess: !!(user && isAdmin)
    });
  }, [isAdmin, user]);

  if (!user) {
    console.log('❌ No user found - redirecting to login');
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    console.log('❌ Not admin - redirecting to login');
    return <Navigate to="/admin/login" replace />;
  }

  console.log('✅ Access granted to admin panel');
  return children;
};

export default ProtectedAdminRoute;

