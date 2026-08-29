// src/auth/PublicOnlyRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext'; 
import type { JSX } from 'react';

interface PublicOnlyRouteProps {
  children: JSX.Element;
}

export const PublicOnlyRoute = ({ children }: PublicOnlyRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();

  // 1. Se o sistema ainda está verificando se tem token, não faz nada (ou mostra um loading)
  // Isso evita que o site "pisque" a tela errada antes de saber quem é o usuário
  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }

  // 2. Se o usuário JÁ ESTÁ logado, manda ele pro Dashboard
  // Não faz sentido ele ver a tela de Login ou a Landing Page de venda
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // 3. Se ele NÃO está logado, libera o acesso à página pública (Login, Home, etc)
  return children;
};