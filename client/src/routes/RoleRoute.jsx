import React from 'react'
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({allowedRoles, children}) => {

    const { auth } = useAuth();

    // If not authenticated at all, send to normal login (admin is handled by ProtectedRoute)
    if (!auth.isAuthenticated) return <Navigate to="/auth/login" replace />;
    if(!allowedRoles.includes(auth.role)){
        return <Navigate to='/unauthorized' replace />;
    }
  return children;
}

export default RoleRoute;