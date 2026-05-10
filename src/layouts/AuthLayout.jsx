import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './AuthLayout.css';

export function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-layout">
      <div className="auth-container">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Layers size={28} />
          </div>
          <span className="auth-logo-text">TaskFlow</span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
