import api from './api';

const SESSION_KEY = 'bn_session';
const TOKEN_KEY = 'bn_token';

const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', {
      email: credentials.email.trim(),
      password: credentials.password,
    });

    const data = response.data;

    if (!data || !data.token) {
      throw new Error('Invalid login response from server.');
    }

    localStorage.setItem(TOKEN_KEY, data.token);

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        accountId: data.accountId,
        email: data.email,
        fullName: data.fullName || 'Admin User',
        role: data.role,
      })
    );

    return {
      ...data,
      fullName: data.fullName || 'Admin User',
    };
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData);

    const data = response.data;

    if (!data || !data.token) {
      throw new Error('Invalid registration response from server.');
    }

    localStorage.setItem(TOKEN_KEY, data.token);

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        accountId: data.accountId,
        email: data.email,
        fullName: data.fullName,
        role: data.role,
      })
    );

    return data;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
  },

  getStoredSession() {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(SESSION_KEY);

    if (!token || !raw) {
      return null;
    }

    try {
      return {
        token,
        ...JSON.parse(raw),
      };
    } catch {
      this.logout();
      return null;
    }
  },
};

export default authService;