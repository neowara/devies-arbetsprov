import axios from 'axios';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  User,
  Book,
  ShelfItem,
  RateBookData,
  SortBy,
} from '../types';

const API_BASE_URL = 'https://devies-reads-be.onrender.com';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  checkAuth: async (): Promise<boolean> => {
    try {
      await api.get('/is-logged-in');
      return true;
    } catch {
      return false;
    }
  },
};

// Users API
export const usersApi = {
  getUser: async (id: string): Promise<User> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  addToShelf: async (userId: string, shelfItem: ShelfItem): Promise<User> => {
    const response = await api.post(`/users/${userId}/shelf`, shelfItem);
    return response.data;
  },

  updateShelf: async (userId: string, shelfItem: ShelfItem): Promise<User> => {
    const response = await api.put(`/users/${userId}/shelf`, shelfItem);
    return response.data;
  },
};

// Books API
export const booksApi = {
  getBooks: async (sortBy?: SortBy): Promise<Book[]> => {
    const params = sortBy ? { sortBy } : {};
    const response = await api.get('/books', { params });
    return response.data;
  },

  getBook: async (id: string): Promise<Book> => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },

  rateBook: async (data: RateBookData): Promise<Book> => {
    const response = await api.post(`/books/${data.bookId}/rate`, data);
    return response.data;
  },
};

export default api;
