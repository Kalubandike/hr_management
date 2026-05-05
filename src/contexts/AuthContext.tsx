import { userSelector } from "@/store/selectors/userSelector";
import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
  useState,
} from "react";
import { useSelector, useDispatch } from "react-redux";
// import { useNavigate } from "react-router";
import { Permission, Group, User, LoginCredentials } from "@/types/user_app";
import { setUserAction } from "@/store/actions/userActions";
import { setToastAction } from "@/store/actions/appActions";
import { AuthService } from "@/services/authService";
import { RBACService } from "@/services/rbacService";
import { auditLogger } from "@/utils/auditLogger";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  clearCache: () => void;
  // User management specific methods
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (resource: string, action: string) => boolean;
  hasAnyGroup: (groupCodes: string[]) => boolean;
  permissions: Permission[];
  groups: Group[];
  // Session management
  sessionWarning: boolean;
  timeUntilExpiry: number;
  extendSession: () => Promise<void>;
  refreshToken: () => Promise<void>;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  isStaff: boolean;
}

// Create Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Props
interface AuthProviderProps {
  children: ReactNode;
}

// Local Storage Keys
const STORAGE_KEYS = {
  TAUX: (codeSociete: string) => `taux_${codeSociete}`,
  CACHE_TIMESTAMP: (key: string) => `${key}_timestamp`,
};

// Cache validity duration (1 hour)
const CACHE_DURATION = 60 * 60 * 1000;

// Helper: Set cache with timestamp
const setCache = (key: string, data: any): void => {
  localStorage.setItem(key, JSON.stringify(data));
  localStorage.setItem(
    STORAGE_KEYS.CACHE_TIMESTAMP(key),
    Date.now().toString()
  );
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const user = useSelector(userSelector);
  const dispatch = useDispatch();
  // const navigate = useNavigate();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionWarning, setSessionWarning] = useState(false);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState(0);
  const initializedRef = useRef(false);

  // Initialize authentication state
  useEffect(() => {
    if (initializedRef.current) return;
    
    const initializeAuth = async () => {
      try {
        const isAuth = AuthService.isAuthenticated();
        const currentUser = AuthService.getCurrentUser();
        
        if (isAuth && currentUser && !user) {
          dispatch(setUserAction(currentUser));
          
          // Load permissions and groups from cache or API
          await loadUserPermissions(currentUser.id);
        } else if (!isAuth && user) {
          dispatch(setUserAction(null));
          setPermissions([]);
          setGroups([]);
        }
        
        initializedRef.current = true;
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        setError('Authentication initialization failed');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [dispatch, user]); // Keep user in dependencies but use ref to prevent re-initialization

  // Load user permissions and groups
  const loadUserPermissions = async (userId: number): Promise<void> => {
    try {
      // Superusers don't need to fetch permissions - they have access to everything
      const currentUser = AuthService.getCurrentUser();
      if (currentUser?.is_superuser) {
        console.log('Superuser detected - skipping permission fetch');
        setPermissions([]);
        setGroups([]);
        return;
      }

      // Try to get from cache first
      const cached = RBACService.getCachedPermissions();
      
      if (cached) {
        setPermissions(cached.permissions);
        setGroups(cached.groups);
        return;
      }

      // Fetch from API if not cached
      const data = await RBACService.fetchUserPermissions(userId);
      setPermissions(data.permissions);
      setGroups(data.groups);
      
    } catch (error) {
      console.error('Failed to load user permissions:', error);
      // Don't throw - allow user to continue with empty permissions
      setPermissions([]);
      setGroups([]);
    }
  };

  // Session monitoring
  useEffect(() => {
    if (!user) return;

    const checkSession = () => {
      try {
        const timeLeft = AuthService.getTimeUntilExpiry();
        setTimeUntilExpiry(timeLeft);
        
        if (AuthService.shouldShowSessionWarning()) {
          setSessionWarning(true);
        } else {
          setSessionWarning(false);
        }

        // Auto-refresh if needed
        if (AuthService.shouldRefreshToken()) {
          // Call refreshToken directly through AuthService to avoid dependency issues
          AuthService.refreshToken().then(() => {
            const updatedUser = AuthService.getCurrentUser();
            if (updatedUser) {
              dispatch(setUserAction(updatedUser));
            }
          }).catch((error) => {
            console.error('Token refresh failed:', error);
            dispatch(setToastAction({
              severity: 'warn',
              summary: 'Session expirée',
              detail: 'Veuillez vous reconnecter',
              life: 3000,
            }));
            // Force logout
            AuthService.logout().then(() => {
              dispatch(setUserAction(null));
              setPermissions([]);
              setGroups([]);
              setSessionWarning(false);
            });
          });
        }

        // Check for inactivity
        if (AuthService.isSessionInactive()) {
          dispatch(setToastAction({
            severity: 'warn',
            summary: 'Session inactive',
            detail: 'Vous avez été déconnecté pour inactivité',
            life: 3000,
          }));
          // Force logout for inactivity
          AuthService.logout().then(() => {
            dispatch(setUserAction(null));
            setPermissions([]);
            setGroups([]);
            setSessionWarning(false);
          });
        }
      } catch (error) {
        console.error('Session check failed:', error);
      }
    };

    const interval = setInterval(checkSession, 30 * 1000);
    checkSession(); // Initial check

    return () => clearInterval(interval);
  }, [user, dispatch]); // Removed refreshToken and logout from dependencies

  // Track user activity
  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const handleActivity = () => {
      AuthService.updateLastActivity();
    };
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity);
    });
    
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [user]);

  // Cache management
  const clearCache = useCallback((): void => {
    // Clear React Query cache
    // queryClient.clear();
    
    // Clear localStorage cache
    Object.keys(localStorage).forEach(key => {
      if (key.includes('_timestamp') || key.includes('taux_')) {
        localStorage.removeItem(key);
      }
    });
  }, []);

  // Authentication methods
  const login = async (credentials: LoginCredentials): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const loginResponse = await AuthService.login(credentials);
      const userFromToken = AuthService.getCurrentUser();
      
      if (userFromToken) {
        dispatch(setUserAction(userFromToken as any));
        
        // Load user permissions and groups
        await loadUserPermissions(userFromToken.id);
        
        // Log successful login
        await auditLogger.logLogin((userFromToken as any).id || (userFromToken as any).user_id, (userFromToken as any).email || (userFromToken as any).email);
      }
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Connexion réussie',
        life: 3000,
      }));
      
    } catch (error: any) {
      const errorMessage = error.message || 'Erreur lors de la connexion';
      setError(errorMessage);
      
      // Log failed login attempt
      await auditLogger.logEvent('LOGIN', 'User', undefined, undefined, {
        error: true,
        error_message: errorMessage,
        attempted_email: credentials.email,
      });
      
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: errorMessage,
        life: 3000,
      }));
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async (): Promise<void> => {
    setLoading(true);
    
    try {
      // Log logout before clearing user data
      if (user) {
        await auditLogger.logLogout();
      }
      
      await AuthService.logout();
      dispatch(setUserAction(null));
      setPermissions([]);
      setGroups([]);
      setSessionWarning(false);
      clearCache();
      
      // Clear RBAC cache
      RBACService.clearCache();
      
      // navigate('/auth/login', { replace: true });
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Déconnexion réussie',
        life: 3000,
      }));
      
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if server call fails
      dispatch(setUserAction(null));
      setPermissions([]);
      setGroups([]);
      RBACService.clearCache();
      // navigate('/auth/login', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [user, dispatch]);

  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      await AuthService.refreshToken();
      const updatedUser = AuthService.getCurrentUser();
      
      if (updatedUser) {
        dispatch(setUserAction(updatedUser));
      }
      
    } catch (error) {
      console.error('Token refresh failed:', error);
      
      dispatch(setToastAction({
        severity: 'warn',
        summary: 'Session expirée',
        detail: 'Veuillez vous reconnecter',
        life: 3000,
      }));
      
      await logout();
      throw error;
    }
  }, [dispatch, logout]);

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

  // Permission and group management
  const hasPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    
    // SuperAdmin bypasses all checks
    if (user.is_superuser) return true;
    
    if (!permissions.length) return false;
    
    return RBACService.hasPermission(permissions, resource, action);
  };

  const hasAnyGroup = (groupCodes: string[]): boolean => {
    if (!user) return false;
    
    // SuperAdmin bypasses all checks
    if (user.is_superuser) return true;
    
    if (!groups.length) return false;
    
    return RBACService.hasAnyGroup(groups, groupCodes);
  };

  // Computed properties for legacy compatibility
  const isAuthenticated = AuthService.isAuthenticated() && !!user;
  const isSuperAdmin = user?.is_superuser || false;
  const isStaff = user?.is_staff || false;

  const value: AuthContextType = {
    user,
    loading: loading ,
    error,
    clearCache,
    login,
    logout,
    hasPermission,
    hasAnyGroup,
    permissions,
    groups,
    sessionWarning,
    timeUntilExpiry,
    extendSession,
    refreshToken,
    isAuthenticated,
    isSuperAdmin,
    isStaff,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Export the AuthContext for use in other files
export { AuthContext };

// Custom hook to use the auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Export types for use in other components
export type { User, AuthContextType };