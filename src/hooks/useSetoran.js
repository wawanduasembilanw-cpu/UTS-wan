import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPaSaya, getMahasiswaSetoran, simpanSetoran, deleteSetoran } from '@/services/api';
import toast from 'react-hot-toast';

// ── Dosen PA Saya ─────────────────────────────────────────────────────────────
// Returns: { nip, nama, email, info_mahasiswa_pa: { ringkasan, daftar_mahasiswa } }
export function usePaSaya() {
  return useQuery({
    queryKey: ['pa-saya'],
    queryFn:  getPaSaya,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

// ── Setoran Per Mahasiswa ─────────────────────────────────────────────────────
// Returns: { info: {...}, setoran: { log, info_dasar, ringkasan, detail } }
export function useMahasiswaSetoran(nim) {
  return useQuery({
    queryKey: ['setoran', nim],
    queryFn:  () => getMahasiswaSetoran(nim),
    enabled:  !!nim,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}

// ── Simpan Setoran ────────────────────────────────────────────────────────────
// dataSetoran: [{ id_komponen_setoran: "SURAH_78", nama_komponen_setoran: "An-Naba'" }]
export function useSimpanSetoran(nim) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dataSetoran, tglSetoran }) => simpanSetoran({ nim, dataSetoran, tglSetoran }),
    onSuccess: () => {
      toast.success("Setoran berhasil divalidasi! ✨");
      qc.invalidateQueries({ queryKey: ['setoran', nim] });
      qc.invalidateQueries({ queryKey: ['pa-saya'] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Gagal menyimpan setoran');
    },
  });
}

// ── Hapus Setoran ─────────────────────────────────────────────────────────────
// id: UUID dari info_setoran.id (bukan id_komponen_setoran)
export function useDeleteSetoran(nim) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => deleteSetoran({ nim, id }),
    onSuccess: () => {
      toast.success("Setoran berhasil dibatalkan!");
      qc.invalidateQueries({ queryKey: ['setoran', nim] });
      qc.invalidateQueries({ queryKey: ['pa-saya'] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Gagal menghapus setoran');
    },
  });
}
