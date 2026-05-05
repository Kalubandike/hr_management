import { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { AuthService, AuthenticationError, SessionExpiredError } from '@/services/authService';
import { LoginCredentials, User } from '@/types/user_app';
import { setUserAction } from '@/store/actions/userActions';
import { setToastAction } from '@/store/actions/appActions';

interface UseAuthReturn {
  // Authentication state
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Authentication methods
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  
  // Session management
  sessionWarning: boolean;
  timeUntilExpiry: number;
  extendSession: () => Promise<void>;
  
  // Activity tracking
  updateActivity: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionWarning, setSessionWarning] = useState(false);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState(0);
  
  // Refs for intervals
  const sessionCheckInterval = useRef(null);
  const activityTrackingInterval = useRef(null);

  /**
   * Initialize authentication state
   */
  const initializeAuth = useCallback(() => {
    try {
      const isAuth = AuthService.isAuthenticated();
      const currentUser = AuthService.getCurrentUser();
      
      setIsAuthenticated(isAuth);
      setUser(currentUser as any);
      
      if (isAuth && currentUser) {
        dispatch(setUserAction(currentUser as any));
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  /**
   * Login user
   */
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    setIsLoading(true);
    try {
      const loginResponse = await AuthService.login(credentials);
      
      // Decode user from token
      const userFromToken = AuthService.getCurrentUser();
      
      setUser(userFromToken as any);
      setIsAuthenticated(true);
      dispatch(setUserAction(userFromToken as any));
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Connexion réussie',
        life: 3000,
      }));
      
    } catch (error) {
      const errorMessage = error instanceof AuthenticationError 
        ? error.message 
        : 'Erreur lors de la connexion';
        
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: errorMessage,
        life: 3000,
      }));
      
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  /**
   * Logout user
   */
  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await AuthService.logout();
      
      setUser(null);
      setIsAuthenticated(false);
      setSessionWarning(false);
      dispatch(setUserAction(null));
      
      // Clear intervals
      if (sessionCheckInterval.current) {
        clearInterval(sessionCheckInterval.current);
      }
      if (activityTrackingInterval.current) {
        clearInterval(activityTrackingInterval.current);
      }
      
      navigate('/auth/login', { replace: true });
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Déconnexion réussie',
        life: 3000,
      }));
      
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if server call fails
      setUser(null);
      setIsAuthenticated(false);
      dispatch(setUserAction(null));
      navigate('/auth/login', { replace: true });
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, navigate]);

  /**
   * Refresh authentication token
   */
  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      await AuthService.refreshToken();
      
      // Update user data from new token
      const updatedUser = AuthService.getCurrentUser();
      setUser(updatedUser as any);
      dispatch(setUserAction(updatedUser as any));
      
    } catch (error) {
      console.error('Token refresh failed:', error);
      
      if (error instanceof SessionExpiredError) {
        dispatch(setToastAction({
          severity: 'warn',
          summary: 'Session expirée',
          detail: 'Veuillez vous reconnecter',
          life: 3000,
        }));
        
        await logout();
      }
      
      throw error;
    }
  }, [dispatch, logout]);

  /**
   * Extend session by refreshing token
   */
  const extendSession = useCallback(async (): Promise<void> => {
    try {
      await refreshToken();
      setSessionWarning(false);
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Session étendue',
        detail: 'Votre session a été prolongée',
        life: 3000,
      }));
      
    } catch (error) {
      console.error('Failed to extend session:', error);
      throw error;
    }
  }, [refreshToken, dispatch]);

  /**
   * Update user activity
   */
  const updateActivity = useCallback(() => {
    if (isAuthenticated) {
      AuthService.updateLastActivity();
    }
  }, [isAuthenticated]);

  /**
   * Check session status and handle automatic refresh
   */
  const checkSessionStatus = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      // Check if session is inactive
      if (AuthService.isSessionInactive()) {
        dispatch(setToastAction({
          severity: 'warn',
          summary: 'Session inactive',
          detail: 'Vous avez été déconnecté pour inactivité',
          life: 3000,
        }));
        await logout();
        return;
      }

      // Update time until expiry
      const timeLeft = AuthService.getTimeUntilExpiry();
      setTimeUntilExpiry(timeLeft);

      // Check if we should show session warning
      if (AuthService.shouldShowSessionWarning()) {
        setSessionWarning(true);
      }

      // Auto-refresh token if needed
      if (AuthService.shouldRefreshToken()) {
        try {
          await refreshToken();
          setSessionWarning(false);
        } catch (error) {
          console.error('Auto token refresh failed:', error);
          // Don't logout immediately, let user handle it
        }
      }

    } catch (error) {
      console.error('Session check failed:', error);
    }
  }, [isAuthenticated, logout, refreshToken, dispatch]);

  /**
   * Setup session monitoring
   */
  useEffect(() => {
    if (isAuthenticated) {
      // Check session every 30 seconds
      sessionCheckInterval.current = setInterval(checkSessionStatus, 30 * 1000);
      
      // Track user activity
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
      
      const handleActivity = () => {
        updateActivity();
      };
      
      events.forEach(event => {
        document.addEventListener(event, handleActivity);
      });
      
      // Initial session check
      checkSessionStatus();
      
      return () => {
        if (sessionCheckInterval.current) {
          clearInterval(sessionCheckInterval.current);
        }
        
        events.forEach(event => {
          document.removeEventListener(event, handleActivity);
        });
      };
    }
  }, [isAuthenticated, checkSessionStatus, updateActivity]);

  /**
   * Initialize auth on mount
   */
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return {
    // Authentication state
    user,
    isAuthenticated,
    isLoading,
    
    // Authentication methods
    login,
    logout,
    refreshToken,
    
    // Session management
    sessionWarning,
    timeUntilExpiry,
    extendSession,
    
    // Activity tracking
    updateActivity,
  };
};

/**
 * Hook specifically for session monitoring (used by SessionWarning component)
 */
export const useSessionMonitor = () => {
  const [sessionWarning, setSessionWarning] = useState(false);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState(0);
  
  const checkInterval = useRef(null);

  const extendSession = useCallback(async () => {
    try {
      await AuthService.refreshToken();
      setSessionWarning(false);
    } catch (error) {
      console.error('Failed to extend session:', error);
      throw error;
    }
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      await AuthService.refreshToken();
    } catch (error) {
      console.error('Failed to refresh token:', error);
      throw error;
    }
  }, []);

  useEffect(() => {
    const checkSession = () => {
      if (AuthService.isAuthenticated()) {
        const timeLeft = AuthService.getTimeUntilExpiry();
        setTimeUntilExpiry(timeLeft);
        
        if (AuthService.shouldShowSessionWarning()) {
          setSessionWarning(true);
        } else {
          setSessionWarning(false);
        }
      }
    };

    // Check every 10 seconds for more responsive warning
    checkInterval.current = setInterval(checkSession, 10 * 1000);
    checkSession(); // Initial check

    return () => {
      if (checkInterval.current) {
        clearInterval(checkInterval.current);
      }
    };
  }, []);

  return {
    sessionWarning,
    timeUntilExpiry,
    extendSession,
    refreshToken,
  };
};