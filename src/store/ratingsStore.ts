import { create } from 'zustand';

interface RatingsState {
  ratings: Record<string, number>; // bookId -> rating
  setRating: (bookId: string, rating: number) => void;
  getRating: (bookId: string) => number | undefined;
  loadRatings: () => void;
}

const STORAGE_KEY = 'book-ratings';

export const useRatingsStore = create<RatingsState>((set, get) => ({
  ratings: {},

  loadRatings: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        set({ ratings: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load ratings:', error);
    }
  },

  setRating: (bookId: string, rating: number) => {
    const newRatings = { ...get().ratings, [bookId]: rating };
    set({ ratings: newRatings });
    // Save to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRatings));
    } catch (error) {
      console.error('Failed to save ratings:', error);
    }
  },

  getRating: (bookId: string) => {
    return get().ratings[bookId];
  },
}));

// Load ratings on initialization
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      useRatingsStore.setState({ ratings: JSON.parse(stored) });
    } catch (error) {
      console.error('Failed to initialize ratings:', error);
    }
  }
}
