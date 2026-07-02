import { useState, useCallback, useRef, useEffect } from 'react';
import { playBeep } from '../utils/audio';

export function useCountdown(duration = 3, flashEnabled = true) {
  const [count, setCount] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const resolveRef = useRef(null);
  const intervalRef = useRef(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startCountdown = useCallback(() => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setIsActive(true);
      setShowFlash(false);
      setCount(duration);
      playBeep();

      let current = duration;

      intervalRef.current = setInterval(() => {
        current -= 1;

        if (current > 0) {
          setCount(current);
          playBeep();
        } else {
          cleanup();
          setCount(null);
          setShowFlash(flashEnabled);

          // Flash duration
          setTimeout(() => {
            if (resolveRef.current) {
              resolveRef.current();
              resolveRef.current = null;
            }
            // Keep flash on slightly longer for visual effect
            setTimeout(() => {
              setShowFlash(false);
              setIsActive(false);
            }, 300);
          }, 150);
        }
      }, 1000);
    });
  }, [duration, cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    count,
    isActive,
    showFlash,
    startCountdown,
  };
}
