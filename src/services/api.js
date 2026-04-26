import { apiClient, kcClient, API_KEY } from './axiosInstance';

const KC_REALM         = 'dev';
const KC_CLIENT        = 'setoran-mobile-dev';
const KC_CLIENT_SECRET = 'aqJp3xnXKudgC7RMOshEQP7ZoVKWzoSl';
const KC_TOKEN_URL     = `/realms/${KC_REALM}/protocol/openid-connect/token`;

// ── Auth ────────────────────────────────────────────────────────────────────
export async function login({ username, password }) {
  const params = new URLSearchParams({
    client_id:     KC_CLIENT,
    client_secret: KC_CLIENT_SECRET,
    grant_type:    'password',
    username,
    password,
    scope:         'openid profile email',
  });
  const { data } = await kcClient.post(KC_TOKEN_URL, params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    params:  { apikey: API_KEY },
  });
  localStorage.setItem('access_token',  data.access_token);
  localStorage.setItem('refresh_token', data.refresh_token);
  localStorage.setItem('id_token',      data.id_token ?? '');
  return data;
}

export async function logout() {
  const idToken = localStorage.getItem('id_token');
  try {
    if (idToken) {
      const params = new URLSearchParams({
        client_id:     KC_CLIENT,
        client_secret: KC_CLIENT_SECRET,
        id_token_hint: idToken,
      });
      await kcClient.post(`/realms/${KC_REALM}/protocol/openid-connect/logout`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        params:  { apikey: API_KEY },
      });
    }
  } catch (_) { /* ignore */ }
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('id_token');
}

// Keycloak userinfo → { sub, name, email, preferred_username, ... }
export async function getUserInfo() {
  const token = localStorage.getItem('access_token');
  const { data } = await kcClient.get(`/realms/${KC_REALM}/protocol/openid-connect/userinfo`, {
    headers: { Authorization: `Bearer ${token}` },
    params:  { apikey: API_KEY },
  });
  return data;
}

// ── Dosen PA ────────────────────────────────────────────────────────────────
// Response: { data: { nip, nama, email, info_mahasiswa_pa: { ringkasan, daftar_mahasiswa } } }
export async function getPaSaya() {
  const { data } = await apiClient.get('/dosen/pa-saya');
  return data?.data ?? data;
}

// ── Setoran Mahasiswa ────────────────────────────────────────────────────────
// Response: { data: { info: {...}, setoran: { log, info_dasar, ringkasan, detail } } }
export async function getMahasiswaSetoran(nim) {
  const { data } = await apiClient.get(`/mahasiswa/setoran/${nim}`);
  return data?.data ?? data;
}

// ── Simpan Setoran ───────────────────────────────────────────────────────────
// Body: { data_setoran: [{ id_komponen_setoran, nama_komponen_setoran }], tgl_setoran }
export async function simpanSetoran({ nim, dataSetoran, tglSetoran }) {
  const { data } = await apiClient.post(`/mahasiswa/setoran/${nim}`, {
    data_setoran: dataSetoran,
    ...(tglSetoran ? { tgl_setoran: tglSetoran } : {}),
  });
  return data;
}

// ── Hapus Setoran ────────────────────────────────────────────────────────────
// Body: { data_setoran: [{ id, id_komponen_setoran, nama_komponen_setoran }] }
export async function deleteSetoran({ nim, id }) {
  const { data } = await apiClient.delete(`/mahasiswa/setoran/${nim}`, {
    data: { data_setoran: [{ id }] },
  });
  return data;
}
