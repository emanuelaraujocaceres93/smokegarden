// frontend/src/App.jsx
import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { setupErrorHandling } from './utils/errorLogger';
import Login from './pages/auth/Login';
import Layout from './components/Layout/Layout';
import PublicMenu from './pages/public/PublicMenu';

function AppContent() {
  const { user, loading, logout } = useAuth();
  const location = window.location;
  const hostname = location.hostname;
  const isPublicDomain = ['www.smokegarden.com.br', 'smokegarden.com.br'].includes(hostname);

  if (loading) return null;

  // Se for domínio público, força a exibição do menu público
  if (isPublicDomain) {
    return <PublicMenu />;
  }

  // Se não está logado no domínio admin, mostra Login
  if (!user) {
    return <Login />;
  }

  return (
    <Layout user={user} onLogout={logout}>
      <Suspense fallback={<div>Carregando...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/estoque" element={<Stock />} />
          <Route path="/orcamentos" element={<Orcamentos />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Stock = lazy(() => import('./pages/stock/Stock'));
const Orcamentos = lazy(() => import('./pages/orcamentos/Orcamentos'));
const Sales = lazy(() => import('./pages/sales/Sales'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
