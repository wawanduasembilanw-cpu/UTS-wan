import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePaSaya } from '@/hooks/useSetoran';
import { LoadingSpinner, ErrorState } from '@/components/common/StateComponents';
import { Users, Search, ChevronRight } from 'lucide-react';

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

function relativeDate(d) {
  if (!d) return '';
  const diff = (new Date() - new Date(d)) / 86400000;
  if (diff < 1) return 'Hari ini';
  if (diff < 7) return 'Minggu ini';
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function MahasiswaRow({ mhs }) {
  const navigate = useNavigate();
  const pct  = mhs.info_setoran?.persentase_progres_setor ?? 0;
  const done = mhs.info_setoran?.total_sudah_setor ?? 0;
  const total = mhs.info_setoran?.total_wajib_setor ?? 23;
  const tgl  = mhs.info_setoran?.tgl_terakhir_setor;
  const smt  = mhs.semester ? `Smt ${mhs.semester}` : '';

  const barColor = pct >= 75 ? '#6366f1' : pct >= 50 ? '#6366f1' : pct >= 25 ? '#8b5cf6' : '#a78bfa';

  return (
    <tr
      onClick={() => navigate(`/mahasiswa/${mhs.nim}`)}
      className="cursor-pointer group transition-colors"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {/* Avatar + Name */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: avatarColor(mhs.nama) }}>
            {initials(mhs.nama)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{mhs.nama}</p>
            <p className="text-xs" style={{ color: '#64748b' }}>
              NIM: {mhs.nim}
              {mhs.angkatan ? ` · Angkatan ${mhs.angkatan}` : ''}
              {smt ? ` · ${smt}` : ''}
            </p>
          </div>
        </div>
      </td>

      {/* Progress */}
      <td className="px-5 py-3.5" style={{ width: '220px' }}>
        <div className="flex items-center gap-2.5">
          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor }} />
          </div>
        </div>
        <p className="text-xs mt-1" style={{ color: '#64748b' }}>
          {done}/{total} setor ({(pct ?? 0).toFixed(1)}%)
        </p>
      </td>

      {/* Terakhir Setor */}
      <td className="px-5 py-3.5" style={{ width: '120px' }}>
        <p className="text-xs font-medium text-slate-300">{relativeDate(tgl) || '—'}</p>
      </td>

      {/* Arrow */}
      <td className="px-4 py-3.5" style={{ width: '40px' }}>
        <ChevronRight className="w-4 h-4 opacity-30 group-hover:opacity-60 transition-opacity"
          style={{ color: '#94a3b8' }} />
      </td>
    </tr>
  );
}

export default function MahasiswaPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = usePaSaya();
  const [search, setSearch]     = useState('');
  const [angkatan, setAngkatan] = useState('');

  if (isLoading) return <LoadingSpinner text="Memuat daftar mahasiswa..." />;
  if (isError)   return <ErrorState title="Gagal memuat data" message={error?.message} />;

  const daftar = data?.info_mahasiswa_pa?.daftar_mahasiswa ?? [];
  const angkatanList = [...new Set(daftar.map(m => m.angkatan).filter(Boolean))].sort((a,b) => b-a);

  const filtered = daftar.filter(m => {
    const q = search.toLowerCase();
    const matchQ = !q || m.nama?.toLowerCase().includes(q) || m.nim?.includes(q);
    const matchA = !angkatan || m.angkatan == angkatan;
    return matchQ && matchA;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <Users className="w-6 h-6" style={{ color: '#94a3b8' }} />
            Mahasiswa PA Saya
          </h1>
          <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
            {daftar.length} mahasiswa dari berbagai angkatan
          </p>
        </div>
        <button
          onClick={() => navigate('/cari')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0 transition-all"
          style={{ background: 'linear-gradient(135deg,#4f46e5,#6366f1)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}
        >
          <Search className="w-4 h-4" />
          Cari by NIM
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#475569' }} />
          <input
            id="mahasiswa-search"
            type="text"
            placeholder="Cari nama atau NIM..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-slate-200 placeholder-slate-600 outline-none"
            style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.07)' }}
          />
        </div>
        <select
          id="angkatan-filter"
          value={angkatan}
          onChange={e => setAngkatan(e.target.value)}
          className="px-4 py-2.5 rounded-xl text-sm text-slate-300 outline-none"
          style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.07)', minWidth: '150px' }}
        >
          <option value="">Semua Angkatan</option>
          {angkatanList.map(a => <option key={a} value={a}>Angkatan {a}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#475569' }}>Mahasiswa</th>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#475569' }}>Progres</th>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#475569' }}>Terakhir Setor</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-sm" style={{ color: '#475569' }}>Tidak ada mahasiswa ditemukan</td></tr>
            ) : (
              filtered.map(m => <MahasiswaRow key={m.nim} mhs={m} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
