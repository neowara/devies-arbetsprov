// Auth types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  password: string;
}

export interface AuthResponse {
  userId: string;
  accessToken: string;
}

// User types
export type ShelfStatus = 'haveRead' | 'currentlyReading' | 'wantToRead';

export interface ShelfItem {
  bookId: string;
  status: ShelfStatus;
}

export interface User {
  id: string;
  username: string;
  shelf: ShelfItem[];
}

// Book types
export interface Book {
  id: string;
  name: string;
  genre: string;
  coverUrl: string;
  description: string;
  averageRating?: number;
  userRating?: number;
  haveRead?: number;
  currentlyReading?: number;
  wantToRead?: number;
}

export interface AddBookData {
  name: string;
  genre: string;
  coverUrl: string;
  description: string;
}

export interface RateBookData {
  bookId: string;
  rating: number;
}

export type SortBy = 'name' | 'haveRead' | 'currentlyReading' | 'wantToRead';
