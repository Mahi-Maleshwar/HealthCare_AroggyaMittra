import React from 'react'
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({children}) => {
    const {auth} = useAuth();
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith('/admin');
    
    // Check for admin token if it's an admin route
    if (isAdminRoute) {
        const adminToken = localStorage.getItem("adminToken");
        
        if (!adminToken) {
            return <Navigate to='/admin/login' replace />;
        }
        return children;
    }

      if (auth.token && !auth.user) return <p>Loading...</p>;

     if (!auth.token) return <Navigate to="/auth/login" replace />;
    // For other routes, check auth context
    if(!auth.isAuthenticated){
        return <Navigate to='/auth/login' replace />;
    }

  return children;
}

export default ProtectedRoute