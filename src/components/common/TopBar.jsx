import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LayoutDashboard, Users, History, LogOut, BookOpen, Menu, X } from 'lucide-react';

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/mahasiswa', icon: Users,           label: 'Mahasiswa PA' },
  { to: '/riwayat',  icon: History,          label: 'Riwayat' },
];

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-dark-800/95 backdrop-blur border-b border-white/5 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-400 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-100">Setoran Hafalan</span>
        </div>
        <button onClick={() => setOpen(true)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400">
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-72 bg-dark-800 border-l border-white/5 flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <span className="text-sm font-bold text-slate-100">Menu</span>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {nav.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to} to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
            </nav>
            <div className="px-3 py-4 border-t border-white/5 space-y-2">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-dark-700/50">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-emerald-400 flex items-center justify-center text-white text-xs font-bold">
                  {(user?.nama || user?.name || 'D').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{user?.nama || user?.name || 'Dosen'}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.nip || user?.preferred_username || ''}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
                <LogOut className="w-4 h-4" />Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
