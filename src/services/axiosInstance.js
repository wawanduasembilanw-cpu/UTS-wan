import axios from 'axios';

const API_KEY  = 'aqJp3xnXKudgC7RMOshEQP7ZoVKWzoSl';
const BASE_URL = 'https://api.tif.uin-suska.ac.id/setoran-dev/v1';
const KC_URL   = 'https://id.tif.uin-suska.ac.id';

// ── Main API instance ───────────────────────────────────────────────────────
export const apiClient = axios.create({ baseURL: BASE_URL });

apiClient.interceptors.request.use((cfg) => {
  cfg.params = { ...(cfg.params || {}), apikey: API_KEY };
  const token = localStorage.getItem('access_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// ── Keycloak token endpoint ─────────────────────────────────────────────────
export const kcClient = axios.create({ baseURL: KC_URL });
export { API_KEY };
