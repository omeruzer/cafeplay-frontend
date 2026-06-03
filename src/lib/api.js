const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  getCafes: (token) =>
    request('/admin/cafes', { headers: { Authorization: `Bearer ${token}` } }),

  createCafe: (token, body) =>
    request('/admin/cafes', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),

  deleteCafe: (token, cafeId) =>
    request(`/admin/cafes/${cafeId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),

  getCafeQR: (token, cafeId) =>
    request(`/admin/cafes/${cafeId}/qr`, { headers: { Authorization: `Bearer ${token}` } }),

  getAnalytics: (token) =>
    request('/admin/analytics', { headers: { Authorization: `Bearer ${token}` } }),
};
