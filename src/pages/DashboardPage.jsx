import { usePaSaya } from '@/hooks/useSetoran';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ErrorState } from '@/components/common/StateComponents';
import { Users, CheckCircle, Clock, TrendingUp, Calendar, ChevronRight } from 'lucide-react';

// ── Avatar helper ─────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  'linear-gradient(135deg,#7c3aed,#6366f1)',
  'linear-gradient(135deg,#0ea5e9,#2563eb)',
  'linear-gradient(135deg,#10b981,#0d9488)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#f43f5e,#e11d48)',
  'linear-gradient(135deg,#8b5cf6,#a78bfa)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
  'linear-gradient(135deg,#ec4899,#db2777)',
];
function avatarColor(name = '') { return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]; }
function initials(name = '')    { return name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase() || '?'; }

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return (
    <div className={`rounded-lg ${className}`}
      style={{ background: 'rgba(255,255,255,0.05)', animation: 'pulse 2s ease-in-out infinite' }} />
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div><Skeleton className="h-8 w-64 mb-2" /><Skeleton className="h-4 w-48" /></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_,i) => <div key={i} className="rounded-2xl p-5 space-y-3" style={{background:'#1a1a27',border:'1px solid rgba(255,255,255,0.05)'}}><Skeleton className="h-4 w-20" /><Skeleton className="h-8 w-14" /><Skeleton className="h-3 w-28" /></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5 space-y-4" style={{background:'#1a1a27',border:'1px solid rgba(255,255,255,0.05)'}}>
          <Skeleton className="h-5 w-44" />
          {[...Array(5)].map((_,i) => <div key={i} className="flex items-center gap-3"><Skeleton className="h-3 w-8" /><Skeleton className="h-2.5 flex-1" /><Skeleton className="h-3 w-14" /></div>)}
        </div>
        <div className="rounded-2xl p-5 space-y-3" style={{background:'#1a1a27',border:'1px solid rgba(255,255,255,0.05)'}}>
          <Skeleton className="h-5 w-36" />
          {[...Array(5)].map((_,i) => <div key={i} className="flex justify-between"><Skeleton className="h-4 w-36" /><Skeleton className="h-4 w-12" /></div>)}
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, iconStyle }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={iconStyle}>
        <Icon className="w-4.5 h-4.5" style={{ width: '18px', height: '18px', color: iconStyle?.iconColor || 'white' }} />
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{label}</p>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const { data, isLoading, isError, error } = usePaSaya();

  if (isLoading) return <DashboardSkeleton />;
  if (isError)   return <ErrorState title="Gagal memuat dashboard" message={error?.message} />;

  const daftar = data?.info_mahasiswa_pa?.daftar_mahasiswa ?? [];
  const total  = daftar.length;
  const sudah  = daftar.filter(m => (m.info_setoran?.total_sudah_setor ?? 0) > 0).length;
  const belum  = total - sudah;
  const avgPct = total > 0
    ? daftar.reduce((s,m) => s + (m.info_setoran?.persentase_progres_setor ?? 0), 0) / total
    : 0;

  // nama dari Keycloak userinfo: field 'name'
  const firstName = (user?.name || user?.nama || user?.given_name || 'Dosen').split(' ')[0];

  // Group by angkatan dari ringkasan yang sudah ada di response
  const ringkasan = data?.info_mahasiswa_pa?.ringkasan ?? [];
  const angkatanList = ringkasan
    .map(r => ({
      angkatan: r.tahun,
      total: r.total,
      aktif: daftar.filter(m => m.angkatan === r.tahun && (m.info_setoran?.total_sudah_setor ?? 0) > 0).length,
    }))
    .sort((a, b) => b.angkatan.localeCompare(a.angkatan));

  // Recent active
  const recentMhs = [...daftar]
    .filter(m => m.info_setoran?.tgl_terakhir_setor)
    .sort((a,b) => new Date(b.info_setoran.tgl_terakhir_setor) - new Date(a.info_setoran.tgl_terakhir_setor))
    .slice(0, 6);

  const relativeDate = (d) => {
    if (!d) return '';
    const diff = (new Date() - new Date(d)) / 86400000;
    if (diff < 1) return 'Hari ini';
    if (diff < 7) return 'Minggu ini';
    return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">
          Selamat datang, <span style={{ color: '#f59e0b' }}>{firstName}</span>! 👋
        </h1>
        <p className="text-sm mt-1" style={{ color: '#64748b' }}>Pantau progres hafalan mahasiswa PA Anda.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Mahasiswa PA" value={total}
          iconStyle={{ background: 'rgba(99,102,241,0.15)', iconColor: '#818cf8' }} />
        <StatCard icon={CheckCircle} label="Sudah Setor"        value={sudah}
          iconStyle={{ background: 'rgba(16,185,129,0.15)', iconColor: '#34d399' }} />
        <StatCard icon={Clock}       label="Belum Setor"        value={belum}
          iconStyle={{ background: 'rgba(245,158,11,0.15)', iconColor: '#fbbf24' }} />
        <StatCard icon={TrendingUp}  label="Rata-rata Progres"  value={`${avgPct.toFixed(1)}%`}
          iconStyle={{ background: 'rgba(139,92,246,0.15)', iconColor: '#a78bfa' }} />
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mahasiswa per Angkatan */}
        <div className="rounded-2xl p-5" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-4 h-4" style={{ color: '#6366f1' }} />
            <h2 className="font-semibold text-slate-200 text-sm">Mahasiswa per Angkatan</h2>
          </div>
          <div className="space-y-3.5">
            {angkatanList.map((item) => {
              const pct = item.total > 0 ? (item.aktif / item.total) * 100 : 0;
              return (
                <div key={item.angkatan} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-10 shrink-0" style={{ color: '#94a3b8' }}>{item.angkatan}</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#6366f1,#818cf8)' }} />
                  </div>
                  <span className="text-xs shrink-0" style={{ color: '#64748b', minWidth: '56px', textAlign: 'right' }}>
                    {item.aktif}/{item.total} aktif
                  </span>
                </div>
              );
            })}
            {angkatanList.length === 0 && <p className="text-center text-sm py-4" style={{ color: '#475569' }}>Tidak ada data</p>}
          </div>
        </div>

        {/* Aktivitas Terkini */}
        <div className="rounded-2xl p-5" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: '#6366f1' }} />
              <h2 className="font-semibold text-slate-200 text-sm">Aktivitas Terkini</h2>
            </div>
            <button onClick={() => navigate('/riwayat')} className="text-xs flex items-center gap-1 transition-colors"
              style={{ color: '#6366f1' }}>
              Lihat semua <ChevronRight className="w-3 h-3" style={{ display: 'inline' }} />→
            </button>
          </div>
          <div className="space-y-3">
            {recentMhs.length > 0 ? recentMhs.map(m => (
              <div key={m.nim} onClick={() => navigate(`/mahasiswa/${m.nim}`)}
                className="flex items-center justify-between cursor-pointer group py-0.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#10b981' }} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{m.nama}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>{relativeDate(m.info_setoran?.tgl_terakhir_setor)}</p>
                  </div>
                </div>
                <span className="text-sm font-bold shrink-0 ml-3" style={{ color: '#818cf8' }}>
                  {m.info_setoran?.total_sudah_setor ?? 0} setor
                </span>
              </div>
            )) : (
              <p className="text-center text-sm py-6" style={{ color: '#475569' }}>Belum ada aktivitas</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
