import { useState, useEffect } from 'react';

/**
 * Custom Hook — useLocalStorage
 *
 * Demonstrates: Custom Hook, useState (lazy initializer), useEffect
 *
 * A generic hook that syncs a piece of state with localStorage.
 * The lazy initializer in useState runs only once on mount, avoiding
 * repeated JSON.parse calls on every render.
 */
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  // Lazy initializer: the function form of useState runs only once
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // useEffect: keeps localStorage in sync whenever value changes
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
