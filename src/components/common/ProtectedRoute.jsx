import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

/* Gunakan inline styles — tidak bergantung pada Tailwind class agar
   selalu tampil bahkan saat CSS belum selesai dimuat */
const Spinner = () => (
  <div style={{ minHeight: '100vh', background: '#0f0f17', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
    <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg,#6366f1,#818cf8)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" style={{ width: '26px', height: '26px' }}>
        <path d="M4 6h16M4 12h12M4 18h8"/>
      </svg>
    </div>
    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Memeriksa sesi...</p>
  </div>
);

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

export function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user)    return <Navigate to="/dashboard" replace />;
  return children;
}
