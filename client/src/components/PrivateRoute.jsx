import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, roles }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!token) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    // If user doesn't have required role, redirect to their default path
    return <Navigate to="/" />;
  }
  
  return children;
};

export default PrivateRoute;
