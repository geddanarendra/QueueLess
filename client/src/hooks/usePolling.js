import { useEffect, useRef } from 'react';

/**
 * Executes a callback at a specified interval for HTTP polling.
 * @param {Function} callback - Async or sync callback function to execute
 * @param {number} delay - Interval delay in milliseconds (default: 5000ms)
 * @param {boolean} active - Whether polling should be active
 */
export const usePolling = (callback, delay = 5000, active = true) => {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active || delay === null) return;

    // Run callback immediately on mount/activation
    savedCallback.current();

    const id = setInterval(() => {
      savedCallback.current();
    }, delay);

    return () => clearInterval(id);
  }, [delay, active]);
};
