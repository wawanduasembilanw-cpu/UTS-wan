import { useState, useMemo } from 'react';
import { useSimpanSetoran } from '@/hooks/useSetoran';
import { X, BookOpen, Calendar, CheckSquare, ChevronDown } from 'lucide-react';

// Semua 37 komponen setoran dari API
const KOMPONEN_LIST = [
  { id: 1,  label: 'Semester 1', nama: 'Al-Fatihah' },
  { id: 2,  label: 'Semester 1', nama: 'An-Nas' },
  { id: 3,  label: 'Semester 1', nama: 'Al-Falaq' },
  { id: 4,  label: 'Semester 1', nama: 'Al-Ikhlas' },
  { id: 5,  label: 'Semester 1', nama: 'Al-Lahab' },
  { id: 6,  label: 'Semester 1', nama: 'An-Nasr' },
  { id: 7,  label: 'Semester 1', nama: 'Al-Kafirun' },
  { id: 8,  label: 'Semester 1', nama: 'Al-Kautsar' },
  { id: 9,  label: 'Semester 1', nama: "Al-Ma'un" },
  { id: 10, label: 'Semester 1', nama: 'Quraisy' },
  { id: 11, label: 'Semester 2', nama: 'Al-Fil' },
  { id: 12, label: 'Semester 2', nama: 'Al-Humazah' },
  { id: 13, label: 'Semester 2', nama: 'Al-Asr' },
  { id: 14, label: 'Semester 2', nama: 'At-Takatsur' },
  { id: 15, label: 'Semester 2', nama: 'Al-Qoriah' },
  { id: 16, label: 'Semester 2', nama: "Al-'Adiyat" },
  { id: 17, label: 'Semester 2', nama: 'Al-Zalzalah' },
  { id: 18, label: 'Semester 2', nama: 'Al-Bayyinah' },
  { id: 19, label: 'Semester 3', nama: 'Al-Qadr' },
  { id: 20, label: 'Semester 3', nama: 'Al-Alaq' },
  { id: 21, label: 'Semester 3', nama: 'At-Tin' },
  { id: 22, label: 'Semester 3', nama: 'Asy-Syarh' },
  { id: 23, label: 'Semester 3', nama: 'Ad-Dhuha' },
  { id: 24, label: 'Semester 3', nama: 'Al-Lail' },
  { id: 25, label: 'Semester 3', nama: 'Asy-Syams' },
  { id: 26, label: 'Semester 3', nama: 'Al-Balad' },
  { id: 27, label: 'Semester 4', nama: 'Al-Fajr' },
  { id: 28, label: 'Semester 4', nama: 'Al-Ghasyiyah' },
  { id: 29, label: 'Semester 4', nama: "Al-A'la" },
  { id: 30, label: 'Semester 4', nama: 'At-Thariq' },
  { id: 31, label: 'Semester 4', nama: 'Al-Buruj' },
  { id: 32, label: 'Semester 4', nama: 'Al-Insyiqaq' },
  { id: 33, label: 'Semester 5', nama: 'Al-Mutaffifin' },
  { id: 34, label: 'Semester 5', nama: 'Al-Infithar' },
  { id: 35, label: 'Semester 5', nama: 'At-Takwir' },
  { id: 36, label: 'Semester 5', nama: 'Abasa' },
  { id: 37, label: 'Semester 6', nama: "An-Nazi'at" },
];

const LABELS = [...new Set(KOMPONEN_LIST.map((k) => k.label))];

export default function ValidasiForm({ nim, setoranData, onClose }) {
  const { mutate, isPending } = useSimpanSetoran(nim);
  const [selected, setSelected] = useState(new Set());
  const [tglSetoran, setTglSetoran] = useState(new Date().toISOString().slice(0, 10));
  const [activeLabel, setActiveLabel] = useState(LABELS[0]);

  // Surah yg sudah divalidasi (dari API)
  const validated = useMemo(() => {
    const ids = new Set();
    (setoranData?.setoran?.sudah_setor ?? []).forEach((s) => ids.add(s.id));
    return ids;
  }, [setoranData]);

  const toggle = (id) => {
    if (validated.has(id)) return; // sudah tervalidasi, tidak bisa toggle
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = (labelItems) => {
    const ids = labelItems.filter((k) => !validated.has(k.id)).map((k) => k.id);
    const allChecked = ids.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) ids.forEach((id) => next.delete(id));
      else            ids.forEach((id) => next.add(id));
      return next;
    });
  };

  const handleSubmit = () => {
    if (selected.size === 0) return;
    const dataSetoran = [...selected].map((id) => ({ id }));
    mutate({ dataSetoran, tglSetoran }, { onSuccess: onClose });
  };

  const labelItems = KOMPONEN_LIST.filter((k) => k.label === activeLabel);

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-dark-800 border-l border-white/5 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-500/15 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-100">Validasi Setoran</p>
              <p className="text-xs text-slate-500">NIM: {nim}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tanggal */}
        <div className="px-6 py-4 border-b border-white/5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
            <Calendar className="w-3.5 h-3.5 inline mr-1" />
            Tanggal Setoran
          </label>
          <input
            id="validasi-tgl"
            type="date"
            className="input-field"
            value={tglSetoran}
            onChange={(e) => setTglSetoran(e.target.value)}
          />
        </div>

        {/* Label Tabs */}
        <div className="flex gap-1 px-6 py-3 border-b border-white/5 overflow-x-auto">
          {LABELS.map((l) => (
            <button
              key={l}
              onClick={() => setActiveLabel(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeLabel === l
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Surah List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{activeLabel}</p>
            <button
              onClick={() => toggleAll(labelItems)}
              className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 font-medium"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Pilih Semua
            </button>
          </div>
          <div className="space-y-1.5">
            {labelItems.map((k) => {
              const isValidated = validated.has(k.id);
              const isSelected  = selected.has(k.id);
              return (
                <button
                  key={k.id}
                  onClick={() => toggle(k.id)}
                  disabled={isValidated}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all border ${
                    isValidated
                      ? 'bg-emerald-500/5 border-emerald-500/20 cursor-default'
                      : isSelected
                      ? 'bg-primary-500/10 border-primary-500/30'
                      : 'bg-dark-700/40 border-white/5 hover:bg-dark-700/70 hover:border-white/10'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                    isValidated ? 'bg-emerald-500 border-emerald-500' :
                    isSelected  ? 'bg-primary-500 border-primary-500' : 'border-white/20'
                  }`}>
                    {(isValidated || isSelected) && (
                      <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm font-medium ${
                    isValidated ? 'text-emerald-400' : isSelected ? 'text-slate-100' : 'text-slate-300'
                  }`}>
                    {k.nama}
                  </span>
                  {isValidated && (
                    <span className="ml-auto text-xs text-emerald-500 shrink-0">Sudah ✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-slate-400">
              {selected.size > 0
                ? <span className="text-primary-400 font-semibold">{selected.size} surah dipilih</span>
                : 'Pilih surah untuk divalidasi'}
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="btn-ghost flex-1">Batal</button>
            <button
              id="validasi-submit"
              onClick={handleSubmit}
              disabled={selected.size === 0 || isPending}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Menyimpan...
                </>
              ) : 'Simpan Validasi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
