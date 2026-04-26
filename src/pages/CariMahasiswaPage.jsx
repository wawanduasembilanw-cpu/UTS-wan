import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';

export default function CariMahasiswaPage() {
  const [nim, setNim]     = useState('');
  const navigate           = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = nim.trim();
    if (!trimmed) return;
    navigate(`/mahasiswa/${trimmed}`);
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="card p-8 w-full max-w-md text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary-500/15 flex items-center justify-center mx-auto mb-5">
          <Search className="w-7 h-7 text-primary-400" />
        </div>
        <h1 className="text-xl font-bold text-slate-100 mb-1">Cari Mahasiswa</h1>
        <p className="text-slate-400 text-sm mb-6">Masukkan NIM untuk melihat detail setoran</p>
        <form onSubmit={handleSearch} className="space-y-3">
          <input
            id="cari-nim"
            type="text"
            className="input-field text-center text-lg tracking-wider font-mono"
            placeholder="Contoh: 12250110000"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            autoFocus
          />
          <button
            id="cari-submit"
            type="submit"
            disabled={!nim.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            Cari <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
