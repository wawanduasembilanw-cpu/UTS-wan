import { usePaSaya } from '@/hooks/useSetoran';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner, ErrorState } from '@/components/common/StateComponents';
import { History, ChevronRight, Calendar } from 'lucide-react';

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
  if (!d) return null;
  const diff = (new Date() - new Date(d)) / 86400000;
  if (diff < 1) return 'Hari ini';
  if (diff < 7) return 'Minggu ini';
  return null;
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function MahasiswaItem({ mhs }) {
  const navigate = useNavigate();
  const pct  = mhs.info_setoran?.persentase_progres_setor ?? 0;
  const done = mhs.info_setoran?.total_sudah_setor ?? 0;
  const total = mhs.info_setoran?.total_wajib_setor ?? 23;
  const tgl  = mhs.info_setoran?.tgl_terakhir_setor;
  const rel  = relativeDate(tgl);

  const barColor = pct >= 75 ? '#6366f1' : '#8b5cf6';

  return (
    <div
      onClick={() => navigate(`/mahasiswa/${mhs.nim}`)}
      className="flex items-center gap-4 px-5 py-4 cursor-pointer group transition-colors"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
        style={{ background: avatarColor(mhs.nama) }}>
        {initials(mhs.nama)}
      </div>

      {/* Name + NIM */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{mhs.nama}</p>
        <p className="text-xs" style={{ color: '#64748b' }}>NIM: {mhs.nim}</p>
      </div>

      {/* Progress bar + count */}
      <div className="hidden sm:flex items-center gap-3 shrink-0" style={{ width: '160px' }}>
        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor }} />
        </div>
        <span className="text-xs shrink-0" style={{ color: '#64748b', width: '60px', textAlign: 'right' }}>
          {done}/{total} setor
        </span>
      </div>

      {/* Date + Badge */}
      <div className="text-right shrink-0 space-y-0.5">
        {tgl && (
          <p className="text-xs flex items-center gap-1 justify-end" style={{ color: '#64748b' }}>
            <Calendar className="w-3 h-3" />
            {formatDate(tgl)}
          </p>
        )}
        {rel && (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399' }}>
            🕐 {rel}
          </span>
        )}
      </div>

      {/* Arrow */}
      <ChevronRight className="w-4 h-4 shrink-0 opacity-30 group-hover:opacity-60 transition-opacity"
        style={{ color: '#94a3b8' }} />
    </div>
  );
}

export default function RiwayatPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = usePaSaya();

  if (isLoading) return <LoadingSpinner text="Memuat riwayat..." />;
  if (isError)   return <ErrorState title="Gagal memuat riwayat" message={error?.message} />;

  const daftar = data?.info_mahasiswa_pa?.daftar_mahasiswa ?? [];

  const aktif = [...daftar]
    .filter(m => m.info_setoran?.tgl_terakhir_setor)
    .sort((a,b) => new Date(b.info_setoran.tgl_terakhir_setor) - new Date(a.info_setoran.tgl_terakhir_setor));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
          <History className="w-5 h-5" style={{ color: '#94a3b8' }} />
          Riwayat Setoran
        </h1>
        <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
          Mahasiswa yang paling baru melakukan setoran.
        </p>
      </div>

      {/* Aktif Setor */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
        {/* Section header */}
        <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-lg">✅</span>
          <span className="font-semibold text-slate-200 text-sm">Sudah Ada Setoran</span>
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}>
            {aktif.length}
          </span>
        </div>

        {aktif.length === 0 ? (
          <p className="text-center py-12 text-sm" style={{ color: '#475569' }}>
            Belum ada mahasiswa yang melakukan setoran
          </p>
        ) : (
          <div>
            {aktif.map(m => <MahasiswaItem key={m.nim} mhs={m} />)}
          </div>
        )}
      </div>
    </div>
  );
}
