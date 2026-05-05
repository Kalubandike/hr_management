import { auditLogger } from '@/utils/auditLogger';

// Security configuration
const SECURITY_CONFIG = {
  // Brute force protection
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  ATTEMPT_WINDOW: 60 * 60 * 1000, // 1 hour
  
  // Rate limiting
  MAX_REQUESTS_PER_MINUTE: 60,
  RATE_LIMIT_WINDOW: 60 * 1000, // 1 minute
  
  // Session security
  MAX_CONCURRENT_SESSIONS: 3,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  
  // Data encryption
  ENCRYPTION_ALGORITHM: 'AES-GCM',
  KEY_LENGTH: 256,
};

interface LoginAttempt {
  email: string;
  timestamp: number;
  ip?: string;
  userAgent?: string;
  success: boolean;
}

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

interface SessionInfo {
  userId: number;
  sessionId: string;
  createdAt: number;
  lastActivity: number;
  ip?: string;
  userAgent?: string;
}

/**
 * Security Service for advanced security features
 */
export class SecurityService {
  private static readonly STORAGE_KEYS = {
    LOGIN_ATTEMPTS: 'security_login_attempts',
    RATE_LIMITS: 'security_rate_limits',
    ACTIVE_SESSIONS: 'security_active_sessions',
    ENCRYPTED_DATA: 'security_encrypted_data',
  };

  // Brute Force Protection
  
  /**
   * Record a login attempt
   */
  static recordLoginAttempt(email: string, success: boolean, ip?: string, userAgent?: string): void {
    const attempts = this.getLoginAttempts();
    const attempt: LoginAttempt = {
      email: email.toLowerCase(),
      timestamp: Date.now(),
      ip,
      userAgent,
      success,
    };
    
    attempts.push(attempt);
    
    // Clean old attempts (older than attempt window)
    const cutoff = Date.now() - SECURITY_CONFIG.ATTEMPT_WINDOW;
    const filteredAttempts = attempts.filter(a => a.timestamp > cutoff);
    
    this.storeLoginAttempts(filteredAttempts);
    
    // Log security event
    try {
      auditLogger.logEvent('CREATE', 'Security', undefined, undefined, {
        action: 'LOGIN_ATTEMPT',
        email,
        success,
        ip,
        userAgent,
        timestamp: attempt.timestamp,
      });
    } catch (error) {
      console.warn('Failed to log security event:', error);
    }
  }

  /**
   * Check if an email is currently locked out
   */
  static isEmailLockedOut(email: string): boolean {
    const attempts = this.getLoginAttempts();
    const emailAttempts = attempts.filter(a => 
      a.email === email.toLowerCase() && 
      !a.success &&
      a.timestamp > Date.now() - SECURITY_CONFIG.ATTEMPT_WINDOW
    );
    
    if (emailAttempts.length >= SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS) {
      const lastAttempt = Math.max(...emailAttempts.map(a => a.timestamp));
      const lockoutExpiry = lastAttempt + SECURITY_CONFIG.LOCKOUT_DURATION;
      
      if (Date.now() < lockoutExpiry) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get remaining lockout time in milliseconds
   */
  static getRemainingLockoutTime(email: string): number {
    if (!this.isEmailLockedOut(email)) return 0;
    
    const attempts = this.getLoginAttempts();
    const emailAttempts = attempts.filter(a => 
      a.email === email.toLowerCase() && 
      !a.success &&
      a.timestamp > Date.now() - SECURITY_CONFIG.ATTEMPT_WINDOW
    );
    
    if (emailAttempts.length >= SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS) {
      const lastAttempt = Math.max(...emailAttempts.map(a => a.timestamp));
      const lockoutExpiry = lastAttempt + SECURITY_CONFIG.LOCKOUT_DURATION;
      
      return Math.max(0, lockoutExpiry - Date.now());
    }
    
    return 0;
  }

  /**
   * Clear successful login attempts for an email
   */
  static clearLoginAttempts(email: string): void {
    const attempts = this.getLoginAttempts();
    const filteredAttempts = attempts.filter(a => a.email !== email.toLowerCase());
    this.storeLoginAttempts(filteredAttempts);
  }

  // Rate Limiting
  
  /**
   * Check if a request should be rate limited
   */
  static isRateLimited(identifier: string): boolean {
    const rateLimits = this.getRateLimits();
    const entry = rateLimits[identifier];
    
    if (!entry) return false;
    
    const now = Date.now();
    const windowExpired = now - entry.windowStart > SECURITY_CONFIG.RATE_LIMIT_WINDOW;
    
    if (windowExpired) {
      delete rateLimits[identifier];
      this.storeRateLimits(rateLimits);
      return false;
    }
    
    return entry.count >= SECURITY_CONFIG.MAX_REQUESTS_PER_MINUTE;
  }

  /**
   * Record a request for rate limiting
   */
  static recordRequest(identifier: string): void {
    const rateLimits = this.getRateLimits();
    const now = Date.now();
    
    if (!rateLimits[identifier] || now - rateLimits[identifier].windowStart > SECURITY_CONFIG.RATE_LIMIT_WINDOW) {
      rateLimits[identifier] = {
        count: 1,
        windowStart: now,
      };
    } else {
      rateLimits[identifier].count++;
    }
    
    this.storeRateLimits(rateLimits);
  }

  // Session Management
  
  /**
   * Create a new session
   */
  static createSession(userId: number, ip?: string, userAgent?: string): string {
    const sessionId = this.generateSessionId();
    const sessions = this.getActiveSessions();
    
    const session: SessionInfo = {
      userId,
      sessionId,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      ip,
      userAgent,
    };
    
    // Remove old sessions for the same user if exceeding limit
    const userSessions = sessions.filter(s => s.userId === userId);
    if (userSessions.length >= SECURITY_CONFIG.MAX_CONCURRENT_SESSIONS) {
      // Remove oldest sessions
      userSessions.sort((a, b) => a.lastActivity - b.lastActivity);
      const sessionsToRemove = userSessions.slice(0, userSessions.length - SECURITY_CONFIG.MAX_CONCURRENT_SESSIONS + 1);
      
      sessionsToRemove.forEach(sessionToRemove => {
        const index = sessions.findIndex(s => s.sessionId === sessionToRemove.sessionId);
        if (index > -1) {
          sessions.splice(index, 1);
        }
      });
    }
    
    sessions.push(session);
    this.storeActiveSessions(sessions);
    
    // Log session creation
    try {
      auditLogger.logEvent('CREATE', 'Security', undefined, undefined, {
        action: 'SESSION_CREATE',
        userId,
        sessionId,
        ip,
        userAgent,
      });
    } catch (error) {
      console.warn('Failed to log session creation:', error);
    }
    
    return sessionId;
  }

  /**
   * Update session activity
   */
  static updateSessionActivity(sessionId: string): void {
    const sessions = this.getActiveSessions();
    const session = sessions.find(s => s.sessionId === sessionId);
    
    if (session) {
      session.lastActivity = Date.now();
      this.storeActiveSessions(sessions);
    }
  }

  /**
   * Remove a session
   */
  static removeSession(sessionId: string): void {
    const sessions = this.getActiveSessions();
    const filteredSessions = sessions.filter(s => s.sessionId !== sessionId);
    this.storeActiveSessions(filteredSessions);
    
    // Log session removal
    try {
      auditLogger.logEvent('DELETE', 'Security', undefined, undefined, {
        action: 'SESSION_REMOVE',
        sessionId,
      });
    } catch (error) {
      console.warn('Failed to log session removal:', error);
    }
  }

  /**
   * Clean expired sessions
   */
  static cleanExpiredSessions(): void {
    const sessions = this.getActiveSessions();
    const now = Date.now();
    const activeSessions = sessions.filter(s => 
      now - s.lastActivity < SECURITY_CONFIG.SESSION_TIMEOUT
    );
    
    if (activeSessions.length !== sessions.length) {
      this.storeActiveSessions(activeSessions);
      
      // Log cleanup
      try {
        auditLogger.logEvent('DELETE', 'Security', undefined, undefined, {
          action: 'SESSION_CLEANUP',
          removedCount: sessions.length - activeSessions.length,
        });
      } catch (error) {
        console.warn('Failed to log session cleanup:', error);
      }
    }
  }

  // Data Encryption (Client-side for sensitive form data)
  
  /**
   * Encrypt sensitive data before storing locally
   */
  static async encryptData(data: string, key?: string): Promise<string> {
    try {
      // Use Web Crypto API for encryption
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      
      // Generate or use provided key
      const cryptoKey = key ? 
        await this.importKey(key) : 
        await this.generateKey();
      
      // Generate IV
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      // Encrypt
      const encrypted = await crypto.subtle.encrypt(
        { name: SECURITY_CONFIG.ENCRYPTION_ALGORITHM, iv },
        cryptoKey,
        dataBuffer
      );
      
      // Combine IV and encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      
      // Convert to base64
      return btoa(String.fromCharCode(...combined));
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt sensitive data
   */
  static async decryptData(encryptedData: string, key: string): Promise<string> {
    try {
      // Convert from base64
      const combined = new Uint8Array(
        atob(encryptedData).split('').map(char => char.charCodeAt(0))
      );
      
      // Extract IV and encrypted data
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);
      
      // Import key
      const cryptoKey = await this.importKey(key);
      
      // Decrypt
      const decrypted = await crypto.subtle.decrypt(
        { name: SECURITY_CONFIG.ENCRYPTION_ALGORITHM, iv },
        cryptoKey,
        encrypted
      );
      
      // Convert back to string
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  // Secure Cache Management
  
  /**
   * Store data in secure cache with expiration
   */
  static setSecureCache(key: string, data: unknown, ttlMs: number = 5 * 60 * 1000): void {
    const cacheEntry = {
      data,
      timestamp: Date.now(),
      ttl: ttlMs,
    };
    
    try {
      const encrypted = btoa(JSON.stringify(cacheEntry));
      sessionStorage.setItem(`secure_cache_${key}`, encrypted);
    } catch (error) {
      console.error('Failed to set secure cache:', error);
    }
  }

  /**
   * Get data from secure cache
   */
  static getSecureCache(key: string): unknown | null {
    try {
      const encrypted = sessionStorage.getItem(`secure_cache_${key}`);
      if (!encrypted) return null;
      
      const cacheEntry = JSON.parse(atob(encrypted));
      const now = Date.now();
      
      // Check if expired
      if (now - cacheEntry.timestamp > cacheEntry.ttl) {
        sessionStorage.removeItem(`secure_cache_${key}`);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.error('Failed to get secure cache:', error);
      return null;
    }
  }

  /**
   * Clear all secure cache
   */
  static clearSecureCache(): void {
    const keys = Object.keys(sessionStorage);
    keys.forEach(key => {
      if (key.startsWith('secure_cache_')) {
        sessionStorage.removeItem(key);
      }
    });
  }

  // Private helper methods
  
  private static getLoginAttempts(): LoginAttempt[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEYS.LOGIN_ATTEMPTS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private static storeLoginAttempts(attempts: LoginAttempt[]): void {
    localStorage.setItem(this.STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
  }

  private static getRateLimits(): Record<string, RateLimitEntry> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEYS.RATE_LIMITS);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private static storeRateLimits(rateLimits: Record<string, RateLimitEntry>): void {
    localStorage.setItem(this.STORAGE_KEYS.RATE_LIMITS, JSON.stringify(rateLimits));
  }

  private static getActiveSessions(): SessionInfo[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEYS.ACTIVE_SESSIONS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private static storeActiveSessions(sessions: SessionInfo[]): void {
    localStorage.setItem(this.STORAGE_KEYS.ACTIVE_SESSIONS, JSON.stringify(sessions));
  }

  private static generateSessionId(): string {
    return crypto.randomUUID();
  }

  private static async generateKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      { name: SECURITY_CONFIG.ENCRYPTION_ALGORITHM, length: SECURITY_CONFIG.KEY_LENGTH },
      true,
      ['encrypt', 'decrypt']
    );
  }

  private static async importKey(keyData: string): Promise<CryptoKey> {
    const keyBuffer = new Uint8Array(
      atob(keyData).split('').map(char => char.charCodeAt(0))
    );
    
    return await crypto.subtle.importKey(
      'raw',
      keyBuffer,
      { name: SECURITY_CONFIG.ENCRYPTION_ALGORITHM },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Get security configuration
   */
  static getConfig() {
    return Object.assign({}, SECURITY_CONFIG);
  }

  /**
   * Initialize security service (cleanup expired data)
   */
  static initialize(): void {
    this.cleanExpiredSessions();
    
    // Clean old login attempts
    const attempts = this.getLoginAttempts();
    const cutoff = Date.now() - SECURITY_CONFIG.ATTEMPT_WINDOW;
    const filteredAttempts = attempts.filter(a => a.timestamp > cutoff);
    this.storeLoginAttempts(filteredAttempts);
    
    // Clean old rate limits
    const rateLimits = this.getRateLimits();
    const now = Date.now();
    const activeRateLimits: Record<string, RateLimitEntry> = {};
    
    Object.entries(rateLimits).forEach(([key, entry]) => {
      if (now - entry.windowStart <= SECURITY_CONFIG.RATE_LIMIT_WINDOW) {
        activeRateLimits[key] = entry;
      }
    });
    
    this.storeRateLimits(activeRateLimits);
  }
}

// Security middleware for API requests
export const securityMiddleware = {
  /**
   * Add security headers to requests
   */
  addSecurityHeaders: (config: Record<string, unknown>) => {
    const headers = (config.headers as Record<string, unknown>) || {};
    config.headers = {
      ...headers,
      'X-Requested-With': 'XMLHttpRequest',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
    };
    return config;
  },

  /**
   * Check rate limiting before request
   */
  checkRateLimit: (identifier: string) => {
    if (SecurityService.isRateLimited(identifier)) {
      throw new Error('Too many requests. Please try again later.');
    }
    SecurityService.recordRequest(identifier);
  },
};

// Initialize security service when module loads
SecurityService.initialize();