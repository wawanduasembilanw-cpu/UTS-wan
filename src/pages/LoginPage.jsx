import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Lock, User, BookOpen, Sparkles, LayoutGrid } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ username: '', password: '' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { toast.error('Isi username dan password'); return; }
    setLoading(true);
    try {
      await login(form);
      toast.success('Selamat datang! 👋');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error_description || err?.response?.data?.message || 'Username atau password salah';
      toast.error(msg);
    } finally { setLoading(false); }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'linear-gradient(135deg, #0a0a14 0%, #0f0f1e 50%, #0c0c18 100%)' }}
    >
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl"
          style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
      </div>

      {/* Card container */}
      <div className="relative flex w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ boxShadow: '0 25px 80px rgba(0,0,0,0.6)' }}>

        {/* ── LEFT: Login Form Card ── */}
        <div className="flex-1 p-8 flex flex-col" style={{ background: '#13131f', minWidth: 0 }}>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}>
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-100 leading-tight">Setoran Hafalan</p>
              <p className="text-xs" style={{ color: '#64748b' }}>Portal Dosen Pembimbing Akademik</p>
            </div>
          </div>

          {/* Title */}
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-slate-100 mb-1">Masuk ke Akun</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>
              Gunakan akun SSO UIN Suska Riau kamu untuk masuk.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 flex-1">
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: '#94a3b8' }}>
                USERNAME / NIP
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: '#475569' }} />
                <input
                  id="login-username"
                  type="text"
                  placeholder="muhammad.tikn@uin-suska.ac.id"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  autoComplete="username"
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-600 outline-none transition-all"
                  style={{
                    background: '#1e1e2e',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: '#94a3b8' }}>
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: '#475569' }} />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-600 outline-none transition-all"
                  style={{
                    background: '#1e1e2e',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 transition-colors"
                  style={{ color: '#475569' }}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
              }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Masuk...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Masuk
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs mt-6" style={{ color: '#334155' }}>
            Hubungi admin TIF jika mengalami kendala login.
          </p>
        </div>

        {/* ── RIGHT: Decorative Stats Panel ── */}
        <div
          className="hidden md:flex flex-col justify-between p-8 relative overflow-hidden"
          style={{
            width: '300px',
            minWidth: '260px',
            background: 'linear-gradient(160deg, #3730a3 0%, #4f46e5 40%, #6366f1 70%, #818cf8 100%)',
          }}
        >
          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full opacity-20 blur-2xl"
            style={{ background: 'radial-gradient(circle, #c7d2fe, transparent)' }} />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full opacity-15 blur-2xl"
            style={{ background: 'radial-gradient(circle, #a5b4fc, transparent)' }} />

          {/* Top spacer */}
          <div />

          {/* Stats */}
          <div className="relative space-y-4">
            {/* Total Mahasiswa PA */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)' }}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
                TOTAL MAHASISWA PA
              </p>
              <p className="text-4xl font-extrabold text-white leading-none mb-1">33</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>dari berbagai angkatan</p>
            </div>

            {/* Validasi Instan */}
            <div className="rounded-2xl p-4 flex items-center gap-3"
              style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(255,255,255,0.15)' }}>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Validasi Instan</p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>Setoran langsung tervalidasi</p>
              </div>
            </div>

            {/* 37 Komponen Hafalan */}
            <div className="rounded-2xl p-4 flex items-center gap-3"
              style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(255,255,255,0.15)' }}>
                <LayoutGrid className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">37 Komponen Hafalan</p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>An-Naba' hingga An-Nas</p>
              </div>
            </div>
          </div>

          {/* Bottom spacer */}
          <div />
        </div>
      </div>
    </div>
  );
}
