// src/auth/PrivateRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Loader } from 'lucide-react';

export const PrivateRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0a1616]">
        <Loader className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  // Se não estiver autenticado, redireciona para login
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};