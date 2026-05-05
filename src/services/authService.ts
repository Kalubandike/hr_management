import axiosInstance from '@/helpers/axiosInstance';
import { AUTH_PATHS } from '@/helpers/config';
import { jwtDecode } from 'jwt-decode';
import { LoginCredentials, LoginResponse, AuthTokens, User } from '@/types/user_app';
import { SecurityService } from './securityService';

interface JwtPayloadUser {
  user_id: number;
  is_superuser: boolean;
  email: string;
  exp: number;
  iat: number;
}

// JWT Authentication Service
export class AuthService {
  private static readonly TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes before expiry
  private static readonly SESSION_WARNING_THRESHOLD = 2 * 60 * 1000; // 2 minutes before expiry
  
  // Storage keys
  private static readonly STORAGE_KEYS = {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    AUTH_USER: 'auth_user',
    TOKEN_EXPIRY: 'token_expiry',
    LAST_ACTIVITY: 'last_activity',
  };

  /**
   * Authenticate user with email and password
   */
  static async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const email = credentials.email.toLowerCase();
    
    // Check for brute force protection
    if (SecurityService.isEmailLockedOut(email)) {
      const remainingTime = SecurityService.getRemainingLockoutTime(email);
      const minutes = Math.ceil(remainingTime / (60 * 1000));
      throw new Error(`Account temporarily locked. Try again in ${minutes} minutes.`);
    }

    try {
      const response = await axiosInstance.post(
        AUTH_PATHS.LOGIN,
        {
          email: credentials.email,
          password: credentials.password,
        }
      );

      if (response.status === 200) {
        const loginResponse: LoginResponse = {
          access_token: response.data.access,
          refresh_token: response.data.refresh,
          user: response.data.user,
        };

        // Store tokens and user data
        this.storeAuthData(loginResponse);
        
        // Update last activity
        this.updateLastActivity();

        // Record successful login attempt
        SecurityService.recordLoginAttempt(email, true, undefined, navigator.userAgent);
        
        // Clear any previous failed attempts
        SecurityService.clearLoginAttempts(email);

        return loginResponse;
      } else {
        throw new Error(response.data?.detail || 'Authentication failed');
      }
    } catch (error: any) {
      // Record failed login attempt
      SecurityService.recordLoginAttempt(email, false, undefined, navigator.userAgent);
      
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Network error - Unable to connect to server');
    }
  }

  /**
   * Refresh access token using refresh token
   */
  static async refreshToken(): Promise<AuthTokens> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await axiosInstance.post(AUTH_PATHS.REFRESH, {
        refresh_token: refreshToken,
      });
      const newAccess = response.data.access_token ?? response.data.access;
      const tokens: AuthTokens = {
        access: newAccess,
        refresh: response.data.refresh ?? refreshToken,
      };

      // Update stored tokens
      this.storeTokens(tokens);
      
      // Update last activity
      this.updateLastActivity();

      return tokens;
    } catch (error: any) {
      // If refresh fails, clear all auth data
      this.clearAuthData();
      throw new Error('Session expired - Please login again');
    }
  }

  /**
   * Logout user and clear all authentication data
   */
  static async logout(): Promise<void> {
    try {
      await axiosInstance.post(AUTH_PATHS.LOGOUT);
    } catch (error) {
      // Continue with logout even if server call fails
      console.warn('Logout endpoint failed:', error);
    } finally {
      this.clearAuthData();
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      // Check if token is expired
      if (decoded.exp && decoded.exp < currentTime) {
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current user from stored token
   */
  static getCurrentUser(): User | null {
    const token = this.getAccessToken();
    const user = localStorage.getItem(this.STORAGE_KEYS.AUTH_USER);
    if (!token || !user) return null;

    try {
      return JSON.parse(user) as User;
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if token needs refresh
   */
  static shouldRefreshToken(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      const timeUntilExpiry = (decoded.exp || 0) - currentTime;
      
      // Refresh if token expires within threshold
      return timeUntilExpiry < (this.TOKEN_REFRESH_THRESHOLD / 1000);
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if session warning should be shown
   */
  static shouldShowSessionWarning(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      const timeUntilExpiry = (decoded.exp || 0) - currentTime;
      
      // Show warning if token expires within threshold
      return timeUntilExpiry < (this.SESSION_WARNING_THRESHOLD / 1000) && timeUntilExpiry > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get time until token expiry in milliseconds
   */
  static getTimeUntilExpiry(): number {
    const token = this.getAccessToken();
    if (!token) return 0;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      const timeUntilExpiry = (decoded.exp || 0) - currentTime;
      
      return Math.max(0, timeUntilExpiry * 1000);
    } catch (error) {
      return 0;
    }
  }

  /**
   * Update last activity timestamp
   */
  static updateLastActivity(): void {
    localStorage.setItem(this.STORAGE_KEYS.LAST_ACTIVITY, Date.now().toString());
  }

  /**
   * Get last activity timestamp
   */
  static getLastActivity(): number {
    const lastActivity = localStorage.getItem(this.STORAGE_KEYS.LAST_ACTIVITY);
    return lastActivity ? parseInt(lastActivity, 10) : Date.now();
  }

  /**
   * Check if session is inactive for too long
   */
  static isSessionInactive(inactivityThreshold: number = 30 * 60 * 1000): boolean {
    const lastActivity = this.getLastActivity();
    const timeSinceLastActivity = Date.now() - lastActivity;
    
    return timeSinceLastActivity > inactivityThreshold;
  }

  // Private helper methods

  private static storeAuthData(loginResponse: LoginResponse): void {
    const tokens: AuthTokens = {
      access: loginResponse.access_token,
      refresh: loginResponse.refresh_token,
    };

    this.storeTokens(tokens);
    
    // Store user data
    localStorage.setItem(this.STORAGE_KEYS.AUTH_USER, JSON.stringify(loginResponse.user));
  }

  private static storeTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, tokens.access);
    localStorage.setItem(this.STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);
    
    // Store token expiry for quick access
    try {
      const decoded = jwtDecode(tokens.access);
      if (decoded.exp) {
        localStorage.setItem(this.STORAGE_KEYS.TOKEN_EXPIRY, decoded.exp.toString());
      }
    } catch (error) {
      console.warn('Failed to decode token for expiry:', error);
    }
  }

  private static getAccessToken(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
  }

  private static getRefreshToken(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
  }

  private static clearAuthData(): void {
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    
    // Also clear any other auth-related data
    localStorage.removeItem('menu_access');
    localStorage.removeItem('access_menu');
  }
}

// Error classes for better error handling
export class AuthenticationError extends Error {
  constructor(message: string = 'Authentication failed') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class SessionExpiredError extends Error {
  constructor(message: string = 'Session expired') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

export class TokenRefreshError extends Error {
  constructor(message: string = 'Token refresh failed') {
    super(message);
    this.name = 'TokenRefreshError';
  }
}