import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  RefreshTokenResponse,
  User,
  UserSession
} from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  status: number;
  message: string;
  details?: unknown;

  constructor(
    status: number,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.message = message;
    this.details = details;
  }
}

const handleApiResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      error: 'Unknown Error',
      message: 'An unexpected error occurred'
    }));

    throw new ApiError(
      response.status,
      errorData.message || 'Request failed',
      errorData.details
    );
  }

  return response.json();
};

const getAuthHeaders = (token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

export const authApi = {
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...userData,
        deviceId: userData.deviceId || generateDeviceId(),
        deviceType: userData.deviceType || detectDeviceType(),
        browserInfo: getBrowserInfo()
      }),
    });

    return handleApiResponse<AuthResponse>(response);
  },

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...credentials,
        deviceId: credentials.deviceId || generateDeviceId(),
        deviceType: credentials.deviceType || detectDeviceType(),
        browserInfo: getBrowserInfo()
      }),
    });

    return handleApiResponse<AuthResponse>(response);
  },

  async refreshToken(refreshData: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(refreshData),
    });

    return handleApiResponse<RefreshTokenResponse>(response);
  },

  async logout(token: string, deviceId?: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ deviceId }),
    });

    await handleApiResponse<void>(response);
  },
};

export const userApi = {
  async getProfile(token: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      headers: getAuthHeaders(token),
    });

    return handleApiResponse<User>(response);
  },

  async updateProfile(token: string, userData: Partial<User>): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(userData),
    });

    return handleApiResponse<User>(response);
  },

  async getSessions(token: string): Promise<UserSession[]> {
    const response = await fetch(`${API_BASE_URL}/users/sessions`, {
      method: 'GET',
      headers: getAuthHeaders(token),
    });

    return handleApiResponse<UserSession[]>(response);
  },

  async revokeSession(token: string, sessionId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/users/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    });

    await handleApiResponse<void>(response);
  },
};

// Utility functions
function generateDeviceId(): string {
  // Try to get from localStorage first
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    // Generate new device ID
    deviceId = `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
}

function detectDeviceType(): 'DESKTOP' | 'MOBILE' | 'TABLET' {
  const userAgent = navigator.userAgent.toLowerCase();

  if (/tablet|ipad|playbook|silk/i.test(userAgent)) {
    return 'TABLET';
  }

  if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(userAgent)) {
    return 'MOBILE';
  }

  return 'DESKTOP';
}

function getBrowserInfo(): string {
  const userAgent = navigator.userAgent;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

  if (isStandalone) {
    return `PWA - ${userAgent}`;
  }

  return userAgent;
}

export { ApiError };