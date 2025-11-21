import { create } from 'zustand';
import { authApi, usersApi } from '../services/api';
import type { LoginCredentials, RegisterData, User } from '../types';

interface AuthState {
  user: User | null;
  userId: string | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  userId: localStorage.getItem('userId'),
  accessToken: localStorage.getItem('accessToken'),
  isAuthenticated: !!localStorage.getItem('accessToken'),
  isLoading: false,

  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login(credentials);
      localStorage.setItem('userId', response.userId);
      localStorage.setItem('accessToken', response.accessToken);

      const user = await usersApi.getUser(response.userId);

      set({
        userId: response.userId,
        accessToken: response.accessToken,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true });
    try {
      const response = await authApi.register(data);
      localStorage.setItem('userId', response.userId);
      localStorage.setItem('accessToken', response.accessToken);

      const user = await usersApi.getUser(response.userId);

      set({
        userId: response.userId,
        accessToken: response.accessToken,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('accessToken');
    set({
      user: null,
      userId: null,
      accessToken: null,
      isAuthenticated: false,
    });
  },

  checkAuth: async () => {
    const { userId, accessToken } = get();
    if (!userId || !accessToken) {
      set({ isAuthenticated: false });
      return;
    }

    try {
      const isValid = await authApi.checkAuth();
      if (isValid) {
        const user = await usersApi.getUser(userId);
        set({ user, isAuthenticated: true });
      } else {
        get().logout();
      }
    } catch {
      get().logout();
    }
  },

  refreshUser: async () => {
    const { userId } = get();
    if (userId) {
      try {
        const user = await usersApi.getUser(userId);
        set({ user });
      } catch (error) {
        console.error('Failed to refresh user:', error);
      }
    }
  },
}));
