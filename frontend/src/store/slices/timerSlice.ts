import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface TimerState {
  timeRemaining: number; // in seconds
  totalTime: number; // in seconds (default 1200 = 20 minutes)
  isRunning: boolean;
  isPaused: boolean;
}

const TWENTY_MINUTES = 20 * 60; // 1200 seconds

const initialState: TimerState = {
  timeRemaining: TWENTY_MINUTES,
  totalTime: TWENTY_MINUTES,
  isRunning: false,
  isPaused: false,
};

const timerSlice = createSlice({
  name: 'timer',
  initialState,
  reducers: {
    startTimer: (state, action: PayloadAction<number | undefined>) => {
      const duration = action.payload || TWENTY_MINUTES;
      state.timeRemaining = duration;
      state.totalTime = duration;
      state.isRunning = true;
      state.isPaused = false;
    },
    pauseTimer: (state) => {
      state.isRunning = false;
      state.isPaused = true;
    },
    resumeTimer: (state) => {
      state.isRunning = true;
      state.isPaused = false;
    },
    tick: (state) => {
      if (state.isRunning && state.timeRemaining > 0) {
        state.timeRemaining -= 1;
      }
      if (state.timeRemaining === 0) {
        state.isRunning = false;
      }
    },
    resetTimer: (state) => {
      state.timeRemaining = state.totalTime;
      state.isRunning = false;
      state.isPaused = false;
    },
    stopTimer: (state) => {
      state.isRunning = false;
      state.isPaused = false;
    },
  },
});

export const {
  startTimer,
  pauseTimer,
  resumeTimer,
  tick,
  resetTimer,
  stopTimer,
} = timerSlice.actions;

export default timerSlice.reducer;
