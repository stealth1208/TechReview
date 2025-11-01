import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  isLoading: boolean;
  errorMessage: string | null;
  successMessage: string | null;
}

const initialState: UiState = {
  isLoading: false,
  errorMessage: null,
  successMessage: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.errorMessage = action.payload;
      state.successMessage = null;
    },
    setSuccess: (state, action: PayloadAction<string>) => {
      state.successMessage = action.payload;
      state.errorMessage = null;
    },
    clearMessages: (state) => {
      state.errorMessage = null;
      state.successMessage = null;
    },
  },
});

export const { setLoading, setError, setSuccess, clearMessages } = uiSlice.actions;

export default uiSlice.reducer;
