import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LayoutDashboard, Users, History, LogOut, BookOpen } from 'lucide-react';

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/mahasiswa', icon: Users,           label: 'Mahasiswa' },
  { to: '/riwayat',  icon: History,          label: 'Riwayat' },
];

// Warna avatar berdasarkan inisial
const avatarColors = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-sky-600',
];

function getAvatarColor(name = '') {
  const idx = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[idx];
}

function getInitials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'U';
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const name  = user?.nama || user?.name || 'Dosen';
  const email = user?.email || user?.preferred_username || '';
  const color = getAvatarColor(name);

  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-[185px] z-40"
      style={{ background: '#13131f', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

      {/* ── Logo ── */}
      <div className="flex items-center gap-2.5 px-5 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}>
          <BookOpen className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-100 leading-tight truncate">Setoran Hafalan</p>
          <p className="text-xs leading-tight" style={{ color: '#64748b' }}>Portal Dosen PA</p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`
            }
            style={({ isActive }) => isActive
              ? { background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }
              : {}
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="w-4 h-4 shrink-0" style={{ color: isActive ? '#a5b4fc' : undefined }} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User + Logout ── */}
      <div className="px-3 pb-4 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)' }}>
          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
            {getInitials(name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">{name}</p>
            <p className="text-xs truncate" style={{ color: '#475569' }}>{email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
          style={{ color: '#f87171' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
