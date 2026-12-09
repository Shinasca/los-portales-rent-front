import api from './api.js';

const ADMIN_SESSION_KEY = 'alq_admin_session';

export const authService = {
  getSession() {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveSession(admin) {
    if (admin) {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(admin));
    } else {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
    window.dispatchEvent(new CustomEvent('alq_admin_session_changed', { detail: admin }));
  },

  async verifySession() {
    const current = this.getSession();
    if (!current?.id) return null;
    try {
      const verified = await api.get(`/administradores/${current.id}`);
      if (!verified || verified.estadoCuenta !== 'activo') {
        this.saveSession(null);
        return null;
      }
      this.saveSession(verified);
      return verified;
    } catch {
      this.saveSession(null);
      return null;
    }
  },

  async login(correo, password) {
    const admin = await api.post('/administradores/login', {
      correo: String(correo || '').trim().toLowerCase(),
      password
    });
    this.saveSession(admin);
    return admin;
  },

  logout() {
    this.saveSession(null);
  },

  async updateProfile(id, payload) {
    const updated = await api.put(`/administradores/${id}`, payload);
    this.saveSession(updated);
    return updated;
  },

  async changePassword(id, actual, nueva) {
    return await api.patch(`/administradores/${id}/password`, { actual, nueva });
  }
};
