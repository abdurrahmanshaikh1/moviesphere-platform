import { useState, useEffect } from 'react';

/**
 * Debounces a value by the given delay.
 * @param {*} value - Value to debounce
 * @param {number} delay - Delay in ms
 * @returns Debounced value
 */
export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
