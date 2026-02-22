'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Movie } from '@/types/tmdb';

const RECENTLY_WATCHED_KEY = 'recently_watched';
const MAX_RECENTLY_WATCHED = 20;

// This function now returns a stable `addMovie` function
export function useRecentlyWatched() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(RECENTLY_WATCHED_KEY);
      if (item) {
        setMovies(JSON.parse(item));
      }
    } catch (error) {
      console.error("Failed to parse recently watched movies from localStorage", error);
      setMovies([]);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const addMovie = useCallback((movie: Movie) => {
    setMovies(prevMovies => {
      const newMovies = [
        movie,
        ...prevMovies.filter(m => m.id !== movie.id)
      ].slice(0, MAX_RECENTLY_WATCHED);
      
      try {
        window.localStorage.setItem(RECENTLY_WATCHED_KEY, JSON.stringify(newMovies));
      } catch (error) {
          console.error("Failed to save recently watched movies to localStorage", error);
      }
      return newMovies;
    });
  }, []);
  
  return { movies: isInitialized ? movies : [], addMovie };
}
