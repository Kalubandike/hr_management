import { useState, useEffect, useCallback } from 'react';
import { SecurityService } from '@/services/securityService';
import { useAuth } from '@/contexts/AuthContext';

interface SecurityState {
  isRateLimited: boolean;
  remainingLockoutTime: number;
  isEmailLocked: boolean;
  sessionCount: number;
}

interface SecurityHookReturn extends SecurityState {
  checkEmailLockout: (email: string) => boolean;
  recordLoginAttempt: (email: string, success: boolean) => void;
  clearLoginAttempts: (email: string) => void;
  isRequestAllowed: (identifier: string) => boolean;
  recordRequest: (identifier: string) => void;
  encryptSensitiveData: (data: string) => Promise<string>;
  decryptSensitiveData: (encryptedData: string, key: string) => Promise<string>;
  setSecureCache: (key: string, data: any, ttl?: number) => void;
  getSecureCache: (key: string) => any | null;
  clearSecureCache: () => void;
  refreshSecurityState: () => void;
}

/**
 * Custom hook for security features
 */
export const useSecurity = (email?: string): SecurityHookReturn => {
  const { user } = useAuth();
  const [securityState, setSecurityState] = useState<SecurityState>({
    isRateLimited: false,
    remainingLockoutTime: 0,
    isEmailLocked: false,
    sessionCount: 0,
  });

  // Update security state
  const refreshSecurityState = useCallback(() => {
    const currentEmail = email || '';
    const userIdentifier = user?.id?.toString() || 'anonymous';
    
    setSecurityState({
      isRateLimited: SecurityService.isRateLimited(userIdentifier),
      remainingLockoutTime: SecurityService.getRemainingLockoutTime(currentEmail),
      isEmailLocked: SecurityService.isEmailLockedOut(currentEmail),
      sessionCount: 0, // This would need to be implemented based on your session tracking
    });
  }, [email, user]);

  // Refresh security state periodically
  useEffect(() => {
    refreshSecurityState();
    
    const interval = setInterval(refreshSecurityState, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, [refreshSecurityState]);

  // Security methods
  const checkEmailLockout = useCallback((emailToCheck: string): boolean => {
    return SecurityService.isEmailLockedOut(emailToCheck);
  }, []);

  const recordLoginAttempt = useCallback((emailToRecord: string, success: boolean): void => {
    const ip = ''; // Would need to get from request or context
    const userAgent = navigator.userAgent;
    
    SecurityService.recordLoginAttempt(emailToRecord, success, ip, userAgent);
    refreshSecurityState();
  }, [refreshSecurityState]);

  const clearLoginAttempts = useCallback((emailToClear: string): void => {
    SecurityService.clearLoginAttempts(emailToClear);
    refreshSecurityState();
  }, [refreshSecurityState]);

  const isRequestAllowed = useCallback((identifier: string): boolean => {
    return !SecurityService.isRateLimited(identifier);
  }, []);

  const recordRequest = useCallback((identifier: string): void => {
    SecurityService.recordRequest(identifier);
    refreshSecurityState();
  }, [refreshSecurityState]);

  const encryptSensitiveData = useCallback(async (data: string): Promise<string> => {
    return await SecurityService.encryptData(data);
  }, []);

  const decryptSensitiveData = useCallback(async (encryptedData: string, key: string): Promise<string> => {
    return await SecurityService.decryptData(encryptedData, key);
  }, []);

  const setSecureCache = useCallback((key: string, data: any, ttl?: number): void => {
    SecurityService.setSecureCache(key, data, ttl);
  }, []);

  const getSecureCache = useCallback((key: string): any | null => {
    return SecurityService.getSecureCache(key);
  }, []);

  const clearSecureCache = useCallback((): void => {
    SecurityService.clearSecureCache();
  }, []);

  return {
    ...securityState,
    checkEmailLockout,
    recordLoginAttempt,
    clearLoginAttempts,
    isRequestAllowed,
    recordRequest,
    encryptSensitiveData,
    decryptSensitiveData,
    setSecureCache,
    getSecureCache,
    clearSecureCache,
    refreshSecurityState,
  };
};

/**
 * Hook for brute force protection specifically
 */
export const useBruteForceProtection = (email?: string) => {
  const { checkEmailLockout, recordLoginAttempt, clearLoginAttempts, remainingLockoutTime, isEmailLocked } = useSecurity(email);
  
  return {
    isLocked: isEmailLocked,
    remainingTime: remainingLockoutTime,
    checkLockout: checkEmailLockout,
    recordAttempt: recordLoginAttempt,
    clearAttempts: clearLoginAttempts,
  };
};

/**
 * Hook for rate limiting
 */
export const useRateLimit = (identifier?: string) => {
  const { isRequestAllowed, recordRequest, isRateLimited } = useSecurity();
  
  const checkAndRecord = useCallback((id?: string) => {
    const finalId = id || identifier || 'default';
    
    if (!isRequestAllowed(finalId)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    
    recordRequest(finalId);
  }, [identifier, isRequestAllowed, recordRequest]);

  return {
    isLimited: isRateLimited,
    checkAndRecord,
  };
};