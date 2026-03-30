import { create } from 'zustand';
import api from '../services/api';
import Cookies from 'js-cookie';

const useAuth = create((set, get) => ({
  user: null,
  token: Cookies.get('token') || localStorage.getItem('token') || null,
  loading: false,
  initialized: false,

  // Initialize auth state
  init: async () => {
    let token = Cookies.get('token') || localStorage.getItem('token');
    console.log('Initializing auth with token:', token ? 'exists' : 'none');

    if (!token) {
      set({ initialized: true, user: null, token: null });
      return;
    }

    set({ loading: true });

    try {
      const { data } = await api.get('/auth/me');
      console.log('Auth init successful:', data);

      Cookies.set('token', token, { expires: 7 });
      localStorage.setItem('token', token);

      set({
        user: data,
        token,
        loading: false,
        initialized: true,
      });
    } catch (error) {
      console.log('Auth init failed:', error.response?.data || error.message);

      Cookies.remove('token');
      localStorage.removeItem('token');

      set({
        user: null,
        token: null,
        loading: false,
        initialized: true,
      });
    }
  },

  async login(email, password) {
    set({ loading: true });

    try {
      const { data } = await api.post('/auth/login', { email, password });
      console.log('Login successful:', data);

      Cookies.set('token', data.token, { expires: 7 });
      localStorage.setItem('token', data.token);

      set({
        user: data.user,
        token: data.token,
        loading: false,
        initialized: true,
      });

      return { success: true, user: data.user };
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);

      set({ loading: false });

      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  async signup(payload) {
    set({ loading: true });

    try {
      const { data } = await api.post('/auth/signup', payload);
      console.log('Signup successful:', data);

      Cookies.set('token', data.token, { expires: 7 });
      localStorage.setItem('token', data.token);

      set({
        user: data.user,
        token: data.token,
        loading: false,
        initialized: true,
      });

      return { success: true, user: data.user };
    } catch (error) {
      console.error('Signup error:', error.response?.data || error.message);

      set({ loading: false });

      return {
        success: false,
        message: error.response?.data?.message || 'Signup failed',
      };
    }
  },

  async fetchMe() {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data });
      return data;
    } catch (error) {
      console.error('Fetch me error:', error.response?.data || error.message);

      Cookies.remove('token');
      localStorage.removeItem('token');

      set({ user: null, token: null });
      return null;
    }
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error.response?.data || error.message);
    }

    Cookies.remove('token');
    localStorage.removeItem('token');

    set({
      user: null,
      token: null,
      initialized: true,
    });

    window.location.href = '/auth';
  },

  isAuthenticated: () => {
    const { user, token } = get();
    return !!(user && token);
  },

  hasRole: (role) => {
    const { user } = get();
    return user?.role === role;
  }
}));

export default useAuth;