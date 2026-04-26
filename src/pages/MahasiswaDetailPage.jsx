import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMahasiswaSetoran, useSimpanSetoran, useDeleteSetoran } from '@/hooks/useSetoran';
import { ErrorState } from '@/components/common/StateComponents';
import {
  ArrowLeft, User, CheckCircle, XCircle, Clock, BookOpen,
  ChevronDown, ChevronUp, Trash2, Plus
} from 'lucide-react';
import toast from 'react-hot-toast';

// ── Avatar & color helpers ─────────────────────────────────────────────────────
const COLORS = [
  'linear-gradient(135deg,#7c3aed,#6366f1)',
  'linear-gradient(135deg,#0ea5e9,#2563eb)',
  'linear-gradient(135deg,#10b981,#0d9488)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#f43f5e,#e11d48)',
  'linear-gradient(135deg,#8b5cf6,#a78bfa)',
];
function avatarColor(name = '') { return COLORS[name.charCodeAt(0) % COLORS.length]; }
function initials(name = '')    { return name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase() || '?'; }

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return <div className={`rounded-lg animate-pulse ${className}`} style={{ background: 'rgba(255,255,255,0.05)' }} />;
}
function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-8 w-48" /></div>
      <div className="rounded-2xl p-6 space-y-4" style={{ background: '#1a1a27' }}>
        <div className="flex gap-4"><Skeleton className="w-16 h-16 rounded-full" /><div className="space-y-2 flex-1"><Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-32" /></div></div>
      </div>
      {[...Array(3)].map((_,i) => <div key={i} className="rounded-2xl p-5 space-y-3" style={{ background: '#1a1a27' }}><Skeleton className="h-5 w-32" />{[...Array(4)].map((_,j) => <Skeleton key={j} className="h-10 w-full" />)}</div>)}
    </div>
  );
}

// ── Label Badge ────────────────────────────────────────────────────────────────
const LABEL_COLORS = {
  KP:        { bg: 'rgba(99,102,241,0.12)', text: '#a5b4fc' },
  SEMKP:     { bg: 'rgba(16,185,129,0.12)', text: '#6ee7b7' },
  DAFTAR_TA: { bg: 'rgba(245,158,11,0.12)', text: '#fcd34d' },
  SEMPRO:    { bg: 'rgba(139,92,246,0.12)', text: '#c4b5fd' },
  SIDANG_TA: { bg: 'rgba(239,68,68,0.12)',  text: '#fca5a5' },
};
function LabelBadge({ label }) {
  const c = LABEL_COLORS[label] || { bg: 'rgba(100,116,139,0.12)', text: '#94a3b8' };
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{ background: c.bg, color: c.text }}>
      {label?.replace('_', ' ')}
    </span>
  );
}

// ── Surah Row ─────────────────────────────────────────────────────────────────
function SurahRow({ item, onDelete, onSimpan, isDeleting, isSimpaning }) {
  const setor = item.sudah_setor;
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors"
      style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${setor ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)'}` }}>
      {/* Status icon */}
      {setor
        ? <CheckCircle className="w-4 h-4 shrink-0" style={{ color: '#34d399' }} />
        : <XCircle    className="w-4 h-4 shrink-0" style={{ color: '#475569' }} />
      }
      {/* Name + arab */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200">{item.nama}</p>
        <p className="text-xs" style={{ color: '#64748b' }}>{item.nama_arab}</p>
      </div>
      {/* Tanggal setor */}
      {setor && item.info_setoran?.tgl_setoran && (
        <span className="text-xs" style={{ color: '#64748b' }}>
          {new Date(item.info_setoran.tgl_setoran).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}
        </span>
      )}
      {/* Actions */}
      {setor ? (
        <button
          onClick={() => onDelete(item.info_setoran?.id, item.nama)}
          disabled={isDeleting}
          className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
          style={{ color: '#f87171' }}
          title="Batalkan setoran"
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          onClick={() => onSimpan(item.id, item.nama)}
          disabled={isSimpaning}
          className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
          style={{ color: '#818cf8' }}
          title="Validasi setoran"
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

// ── Group Section ─────────────────────────────────────────────────────────────
function GroupSection({ label, items, onDelete, onSimpan, isDeleting, isSimpaning }) {
  const [open, setOpen] = useState(true);
  const done  = items.filter(i => i.sudah_setor).length;
  const total = items.length;
  const pct   = total > 0 ? (done/total)*100 : 0;
  const c     = LABEL_COLORS[label] || { bg: 'rgba(100,116,139,0.12)', text: '#94a3b8' };

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-3 w-full px-5 py-4 text-left"
        style={{ borderBottom: open ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
      >
        <LabelBadge label={label} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-slate-200">{done}/{total} setor</span>
            <span className="text-xs" style={{ color: '#64748b' }}>({pct.toFixed(0)}%)</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden w-32" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.text }} />
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: '#475569' }} />
               : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: '#475569' }} />}
      </button>
      {open && (
        <div className="p-4 space-y-2">
          {items.map(item => (
            <SurahRow
              key={item.id}
              item={item}
              onDelete={onDelete}
              onSimpan={onSimpan}
              isDeleting={isDeleting}
              isSimpaning={isSimpaning}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function MahasiswaDetailPage() {
  const { nim }  = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useMahasiswaSetoran(nim);
  const { mutate: simpan, isPending: isSimpaning } = useSimpanSetoran(nim);
  const { mutate: hapus,  isPending: isDeleting  } = useDeleteSetoran(nim);

  const [activeTab, setActiveTab] = useState('setoran'); // 'setoran' | 'log'

  if (isLoading) return <DetailSkeleton />;
  if (isError)   return <ErrorState title="Gagal memuat data mahasiswa" message={error?.message} />;

  // ── Parse API response ──────────────────────────────────────────────────────
  const info    = data?.info    ?? {};
  const setoran = data?.setoran ?? {};
  const detail  = setoran?.detail  ?? [];
  const log     = setoran?.log     ?? [];
  const infoDsr = setoran?.info_dasar ?? {};

  const totalWajib  = infoDsr?.total_wajib_setor      ?? 37;
  const totalSudah  = infoDsr?.total_sudah_setor       ?? 0;
  const totalBelum  = infoDsr?.total_belum_setor       ?? totalWajib;
  const pct         = infoDsr?.persentase_progres_setor ?? 0;

  // Group detail by label
  const groups = {};
  detail.forEach(item => {
    const g = item.label || 'LAINNYA';
    if (!groups[g]) groups[g] = [];
    groups[g].push(item);
  });
  const labelOrder = ['KP', 'SEMKP', 'DAFTAR_TA', 'SEMPRO', 'SIDANG_TA'];
  const orderedGroups = [
    ...labelOrder.filter(l => groups[l]),
    ...Object.keys(groups).filter(l => !labelOrder.includes(l)),
  ];

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSimpan = (idKomponen, namaKomponen) => {
    simpan({
      dataSetoran: [{ id_komponen_setoran: idKomponen, nama_komponen_setoran: namaKomponen }],
    });
  };

  const handleDelete = (idSetoran, namaKomponen) => {
    if (!idSetoran) { toast.error('ID setoran tidak ditemukan'); return; }
    hapus({ id: idSetoran });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#64748b' }}
        onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      {/* Info Card */}
      <div className="rounded-2xl p-6" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
            style={{ background: avatarColor(info.nama || '') }}>
            {initials(info.nama || '')}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-slate-100">{info.nama || '—'}</h1>
            <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
              NIM: {info.nim} · Angkatan {info.angkatan} · Semester {info.semester}
            </p>
            <p className="text-xs mt-0.5 truncate" style={{ color: '#475569' }}>{info.email}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold" style={{ color: '#818cf8' }}>{pct.toFixed(1)}%</p>
            <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{totalSudah}/{totalWajib} setor</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#6366f1,#818cf8)' }} />
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: '#64748b' }}>
            <span>{totalSudah} sudah setor</span>
            <span>{totalBelum} belum setor</span>
          </div>
        </div>

        {/* Ringkasan per label */}
        {setoran?.ringkasan?.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 mt-5">
            {setoran.ringkasan.map(r => {
              const c = LABEL_COLORS[r.label] || { bg: 'rgba(100,116,139,0.12)', text: '#94a3b8' };
              return (
                <div key={r.label} className="rounded-xl p-3 text-center"
                  style={{ background: c.bg }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: c.text }}>{r.label?.replace('_',' ')}</p>
                  <p className="text-sm font-bold text-slate-200">{r.total_sudah_setor}/{r.total_wajib_setor}</p>
                  <p className="text-xs" style={{ color: '#64748b' }}>{r.persentase_progres_setor?.toFixed(0)}%</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: '#1a1a27' }}>
        {[
          { id: 'setoran', icon: BookOpen, label: 'Detail Setoran' },
          { id: 'log',     icon: Clock,    label: `Log Aktivitas (${log.length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all"
            style={activeTab === tab.id
              ? { background: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }
              : { color: '#64748b' }
            }
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Detail Setoran Tab */}
      {activeTab === 'setoran' && (
        <div className="space-y-4">
          {orderedGroups.map(label => (
            <GroupSection
              key={label}
              label={label}
              items={groups[label]}
              onDelete={handleDelete}
              onSimpan={handleSimpan}
              isDeleting={isDeleting}
              isSimpaning={isSimpaning}
            />
          ))}
          {orderedGroups.length === 0 && (
            <p className="text-center py-10 text-sm" style={{ color: '#475569' }}>
              Belum ada data setoran
            </p>
          )}
        </div>
      )}

      {/* Log Tab */}
      {activeTab === 'log' && (
        <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.05)' }}>
          {log.length === 0 ? (
            <p className="text-center py-10 text-sm" style={{ color: '#475569' }}>Belum ada log aktivitas</p>
          ) : (
            <div>
              {log.map(item => (
                <div key={item.id}
                  className="flex items-start gap-3 px-5 py-4"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      background: item.aksi === 'VALIDASI' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                    }}>
                    {item.aksi === 'VALIDASI'
                      ? <CheckCircle className="w-3.5 h-3.5" style={{ color: '#34d399' }} />
                      : <XCircle    className="w-3.5 h-3.5" style={{ color: '#f87171' }} />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200">{item.keterangan}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>
                      Oleh: {item.dosen_yang_mengesahkan?.nama || '—'}
                    </p>
                  </div>
                  <span className="text-xs shrink-0" style={{ color: '#475569' }}>
                    {new Date(item.timestamp).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
