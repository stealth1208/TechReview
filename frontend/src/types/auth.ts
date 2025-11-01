export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profilePicture: string | null;
  preferences: Record<string, unknown>;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  assessmentStats?: {
    totalAssessments: number;
    averageScore: number;
    categoriesCompleted: number;
    bestCategory: string | null;
  };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceId?: string;
  deviceType?: 'DESKTOP' | 'MOBILE' | 'TABLET';
  browserInfo?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  deviceId?: string;
  deviceType?: 'DESKTOP' | 'MOBILE' | 'TABLET';
  browserInfo?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string>;
  clearError: () => void;
}

export interface UserSession {
  id: string;
  deviceId: string;
  deviceType: 'DESKTOP' | 'MOBILE' | 'TABLET';
  browserInfo: string | null;
  lastActivityAt: string;
  createdAt: string;
}