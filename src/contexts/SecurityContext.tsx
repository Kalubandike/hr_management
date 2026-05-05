import React, { createContext, useContext, useEffect, useState } from 'react';
import { SecurityService } from '@/services/securityService';
import { useAuth } from './AuthContext';

interface SecurityContextType {
  isInitialized: boolean;
  securityConfig: any;
  // Brute force protection
  checkEmailLockout: (email: string) => boolean;
  getRemainingLockoutTime: (email: string) => number;
  recordLoginAttempt: (email: string, success: boolean) => void;
  clearLoginAttempts: (email: string) => void;
  // Rate limiting
  isRateLimited: (identifier: string) => boolean;
  recordRequest: (identifier: string) => void;
  // Secure caching
  setSecureCache: (key: string, data: any, ttl?: number) => void;
  getSecureCache: (key: string) => any | null;
  clearSecureCache: () => void;
  // Data encryption
  encryptData: (data: string) => Promise<string>;
  decryptData: (encryptedData: string, key: string) => Promise<string>;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};

interface SecurityProviderProps {
  children: React.ReactNode;
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);
  const [securityConfig, setSecurityConfig] = useState(null);

  // Initialize security service
  useEffect(() => {
    try {
      SecurityService.initialize();
      setSecurityConfig(SecurityService.getConfig());
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize security service:', error);
    }
  }, []);

  // Cleanup expired data periodically
  useEffect(() => {
    if (!isInitialized) return;

    const cleanup = () => {
      SecurityService.cleanExpiredSessions();
    };

    // Run cleanup every 5 minutes
    const interval = setInterval(cleanup, 5 * 60 * 1000);
    
    // Initial cleanup
    cleanup();

    return () => clearInterval(interval);
  }, [isInitialized]);

  // Brute force protection methods
  const checkEmailLockout = (email: string): boolean => {
    return SecurityService.isEmailLockedOut(email);
  };

  const getRemainingLockoutTime = (email: string): number => {
    return SecurityService.getRemainingLockoutTime(email);
  };

  const recordLoginAttempt = (email: string, success: boolean): void => {
    const ip = ''; // Would need to be obtained from request context
    const userAgent = navigator.userAgent;
    SecurityService.recordLoginAttempt(email, success, ip, userAgent);
  };

  const clearLoginAttempts = (email: string): void => {
    SecurityService.clearLoginAttempts(email);
  };

  // Rate limiting methods
  const isRateLimited = (identifier: string): boolean => {
    return SecurityService.isRateLimited(identifier);
  };

  const recordRequest = (identifier: string): void => {
    SecurityService.recordRequest(identifier);
  };

  // Secure caching methods
  const setSecureCache = (key: string, data: any, ttl?: number): void => {
    SecurityService.setSecureCache(key, data, ttl);
  };

  const getSecureCache = (key: string): any | null => {
    return SecurityService.getSecureCache(key);
  };

  const clearSecureCache = (): void => {
    SecurityService.clearSecureCache();
  };

  // Data encryption methods
  const encryptData = async (data: string): Promise<string> => {
    return await SecurityService.encryptData(data);
  };

  const decryptData = async (encryptedData: string, key: string): Promise<string> => {
    return await SecurityService.decryptData(encryptedData, key);
  };

  const value: SecurityContextType = {
    isInitialized,
    securityConfig,
    checkEmailLockout,
    getRemainingLockoutTime,
    recordLoginAttempt,
    clearLoginAttempts,
    isRateLimited,
    recordRequest,
    setSecureCache,
    getSecureCache,
    clearSecureCache,
    encryptData,
    decryptData,
  };

  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
};

// Export the context for direct use if needed
export { SecurityContext };