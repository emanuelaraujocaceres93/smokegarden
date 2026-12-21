// frontend/src/App.jsx
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/auth/Login';
import Layout from './components/Layout/Layout';
import PublicMenu from './pages/public/PublicMenu';

const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Stock = lazy(() => import('./pages/stock/Stock'));
const Orcamentos = lazy(() => import('./pages/orcamentos/Orcamentos'));
const Sales = lazy(() => import('./pages/sales/Sales'));

function AppContent() {
  const { user, loading, logout } = useAuth();
  const hostname = window.location.hostname;
  const isPublicDomain = ['www.smokegarden.com.br', 'smokegarden.com.br'].includes(hostname);

  if (loading) return <PageLoader />;

  if (isPublicDomain) {
    return <PublicMenu />;
  }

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
