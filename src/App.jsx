import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute, PublicRoute } from '@/components/common/ProtectedRoute';
import Layout from '@/components/common/Layout';
import ErrorBoundary from '@/components/common/ErrorBoundary';

// Pages
import LoginPage          from '@/pages/LoginPage';
import DashboardPage      from '@/pages/DashboardPage';
import MahasiswaPage      from '@/pages/MahasiswaPage';
import MahasiswaDetailPage from '@/pages/MahasiswaDetailPage';
import RiwayatPage        from '@/pages/RiwayatPage';
import CariMahasiswaPage  from '@/pages/CariMahasiswaPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />

      {/* Protected */}
      <Route path="/dashboard" element={
        <ProtectedRoute><Layout><ErrorBoundary><DashboardPage /></ErrorBoundary></Layout></ProtectedRoute>
      } />
      <Route path="/mahasiswa" element={
        <ProtectedRoute><Layout><ErrorBoundary><MahasiswaPage /></ErrorBoundary></Layout></ProtectedRoute>
      } />
      <Route path="/mahasiswa/:nim" element={
        <ProtectedRoute><Layout><ErrorBoundary><MahasiswaDetailPage /></ErrorBoundary></Layout></ProtectedRoute>
      } />
      <Route path="/riwayat" element={
        <ProtectedRoute><Layout><ErrorBoundary><RiwayatPage /></ErrorBoundary></Layout></ProtectedRoute>
      } />
      <Route path="/cari" element={
        <ProtectedRoute><Layout><ErrorBoundary><CariMahasiswaPage /></ErrorBoundary></Layout></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e1e2a',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#1e1e2a' } },
              error:   { iconTheme: { primary: '#f87171', secondary: '#1e1e2a' } },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
