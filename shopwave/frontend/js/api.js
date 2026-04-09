const BASE = '/api';

const api = {
  _token: () => localStorage.getItem('sw_token'),

  _headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this._token()) h['Authorization'] = `Bearer ${this._token()}`;
    return h;
  },

  async get(path) {
    try {
      const r = await fetch(BASE + path, { headers: this._headers() });
      return await r.json();
    } catch (e) { return { error: e.message }; }
  },

  async post(path, body) {
    try {
      const r = await fetch(BASE + path, { method: 'POST', headers: this._headers(), body: JSON.stringify(body) });
      return await r.json();
    } catch (e) { return { error: e.message }; }
  },

  async put(path, body) {
    try {
      const r = await fetch(BASE + path, { method: 'PUT', headers: this._headers(), body: JSON.stringify(body) });
      return await r.json();
    } catch (e) { return { error: e.message }; }
  },

  async delete(path) {
    try {
      const r = await fetch(BASE + path, { method: 'DELETE', headers: this._headers() });
      return await r.json();
    } catch (e) { return { error: e.message }; }
  }
};
