import React, { createContext, useReducer, useEffect, useCallback } from 'react';
import type { AuthState, AuthContextType, LoginRequest, RegisterRequest, User } from '../types/auth';
import { authApi, ApiError } from '../services/api';

// Auth state management
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; accessToken: string } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true, // Start with loading to check for existing session
  error: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

// Token storage utilities
const TOKEN_STORAGE_KEY = 'accessToken';
const REFRESH_TOKEN_STORAGE_KEY = 'refreshToken';

const getStoredTokens = () => {
  return {
    accessToken: localStorage.getItem(TOKEN_STORAGE_KEY),
    refreshToken: localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY),
  };
};

const setStoredTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
};

const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const { accessToken, refreshToken } = getStoredTokens();

      if (accessToken && refreshToken) {
        try {
          // Try to refresh the token to ensure it's still valid
          const response = await authApi.refreshToken({ refreshToken });
          setStoredTokens(response.accessToken, response.refreshToken);

          // Get user profile with new token
          const userProfile = await import('../services/api').then(api =>
            api.userApi.getProfile(response.accessToken)
          );

          dispatch({
            type: 'AUTH_SUCCESS',
            payload: {
              user: userProfile,
              accessToken: response.accessToken,
            },
          });
        } catch (error) {
          // Token refresh failed, clear stored tokens
          clearStoredTokens();
          dispatch({ type: 'LOGOUT' });
        }
      } else {
        // No tokens found
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authApi.login(credentials);
      setStoredTokens(response.accessToken, response.refreshToken);

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
        },
      });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      throw error;
    }
  }, []);

  const register = useCallback(async (userData: RegisterRequest) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authApi.register(userData);
      setStoredTokens(response.accessToken, response.refreshToken);

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
        },
      });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: message });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    const { accessToken } = getStoredTokens();

    if (accessToken) {
      try {
        await authApi.logout(accessToken);
      } catch (error) {
        // Even if logout fails on server, clear local tokens
        console.error('Logout error:', error);
      }
    }

    clearStoredTokens();
    dispatch({ type: 'LOGOUT' });
  }, []);

  const refreshToken = useCallback(async () => {
    const { refreshToken: storedRefreshToken } = getStoredTokens();

    if (!storedRefreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await authApi.refreshToken({ refreshToken: storedRefreshToken });
      setStoredTokens(response.accessToken, response.refreshToken);

      // Update the access token in state
      if (state.user) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: state.user,
            accessToken: response.accessToken,
          },
        });
      }

      return response.accessToken;
    } catch (error) {
      // Refresh failed, logout user
      clearStoredTokens();
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  }, [state.user]);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const contextValue: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    refreshToken,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};