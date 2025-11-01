import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseTimerOptions {
  initialTime?: number; // in seconds
  timeLimit?: number; // in seconds
  onTimeUpdate?: (elapsed: number, remaining: number) => void;
  onTimeExpired?: () => void;
  autoStart?: boolean;
}

export interface UseTimerReturn {
  // Time state
  timeElapsed: number;
  timeRemaining: number;

  // Timer state
  isRunning: boolean;
  isPaused: boolean;
  isExpired: boolean;

  // Controls
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: (newInitialTime?: number) => void;

  // Utilities
  formatTime: (seconds: number) => string;
  getProgress: () => number; // percentage
}

export const useTimer = (options: UseTimerOptions = {}): UseTimerReturn => {
  const {
    initialTime = 0,
    timeLimit = 1200, // 20 minutes default
    onTimeUpdate,
    onTimeExpired,
    autoStart = false,
  } = options;

  const [timeElapsed, setTimeElapsed] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now() - initialTime * 1000);

  const timeRemaining = Math.max(0, timeLimit - timeElapsed);
  const isExpired = timeElapsed >= timeLimit;

  const clearTimerInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const updateTime = useCallback(() => {
    const now = Date.now();
    const elapsed = Math.floor((now - startTimeRef.current) / 1000);
    setTimeElapsed(elapsed);

    const remaining = Math.max(0, timeLimit - elapsed);

    if (onTimeUpdate) {
      onTimeUpdate(elapsed, remaining);
    }

    if (elapsed >= timeLimit) {
      setIsRunning(false);
      setIsPaused(false);
      if (onTimeExpired) {
        onTimeExpired();
      }
    }
  }, [timeLimit, onTimeUpdate, onTimeExpired]);

  // Main timer effect
  useEffect(() => {
    if (isRunning && !isPaused && !isExpired) {
      intervalRef.current = setInterval(updateTime, 1000);
    } else {
      clearInterval();
    }

    return clearInterval;
  }, [isRunning, isPaused, isExpired, updateTime, clearInterval]);

  // Initialize timer
  useEffect(() => {
    startTimeRef.current = Date.now() - initialTime * 1000;
    setTimeElapsed(initialTime);
  }, [initialTime]);

  const start = useCallback(() => {
    startTimeRef.current = Date.now() - timeElapsed * 1000;
    setIsRunning(true);
    setIsPaused(false);
  }, [timeElapsed]);

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    startTimeRef.current = Date.now() - timeElapsed * 1000;
    setIsPaused(false);
  }, [timeElapsed]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    clearInterval();
  }, [clearInterval]);

  const reset = useCallback((newInitialTime = 0) => {
    setTimeElapsed(newInitialTime);
    setIsRunning(false);
    setIsPaused(false);
    startTimeRef.current = Date.now() - newInitialTime * 1000;
    clearInterval();
  }, [clearInterval]);

  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getProgress = useCallback((): number => {
    return timeLimit > 0 ? Math.min(100, (timeElapsed / timeLimit) * 100) : 0;
  }, [timeElapsed, timeLimit]);

  return {
    // Time state
    timeElapsed,
    timeRemaining,

    // Timer state
    isRunning,
    isPaused,
    isExpired,

    // Controls
    start,
    pause,
    resume,
    stop,
    reset,

    // Utilities
    formatTime,
    getProgress,
  };
};