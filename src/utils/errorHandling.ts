import { AxiosError } from 'axios';

// Error types
export interface ApiError {
  message: string;
  code?: string;
  field?: string;
  details?: Record<string, any>;
}

export interface ErrorState {
  hasError: boolean;
  message: string;
  code?: string;
  canRetry: boolean;
  retryCount: number;
}

// Error parsing utilities
export const parseApiError = (error: unknown): ApiError => {
  if (error instanceof AxiosError) {
    const response = error.response;

    // Handle different error response formats
    if (response?.data) {
      const data = response.data;

      // Django REST Framework error format
      if (data.detail) {
        return {
          message: data.detail,
          code: data.code || `HTTP_${response.status}`,
          details: data
        };
      }

      // Field validation errors
      if (typeof data === 'object' && !Array.isArray(data)) {
        const fieldErrors = Object.entries(data)
          .map(([field, messages]) => {
            const messageArray = Array.isArray(messages) ? messages : [messages];
            return `${field}: ${messageArray.join(', ')}`;
          })
          .join('; ');

        return {
          message: fieldErrors || 'Erreur de validation',
          code: `VALIDATION_ERROR`,
          details: data
        };
      }

      // Array of error messages
      if (Array.isArray(data)) {
        return {
          message: data.join(', '),
          code: `HTTP_${response.status}`,
          details: data
        };
      }

      // String error message
      if (typeof data === 'string') {
        return {
          message: data,
          code: `HTTP_${response.status}`,
          details: { raw: data }
        };
      }
    }

    // Network or other axios errors
    if (error.code === 'NETWORK_ERROR') {
      return {
        message: 'Erreur de connexion réseau. Vérifiez votre connexion internet.',
        code: 'NETWORK_ERROR'
      };
    }

    if (error.code === 'ECONNABORTED') {
      return {
        message: 'La requête a expiré. Veuillez réessayer.',
        code: 'TIMEOUT'
      };
    }

    // HTTP status based messages
    const status = response?.status;
    switch (status) {
      case 400:
        return {
          message: 'Requête invalide. Vérifiez les données saisies.',
          code: 'BAD_REQUEST'
        };
      case 401:
        return {
          message: 'Session expirée. Veuillez vous reconnecter.',
          code: 'UNAUTHORIZED'
        };
      case 403:
        return {
          message: 'Accès refusé. Vous n\'avez pas les permissions nécessaires.',
          code: 'FORBIDDEN'
        };
      case 404:
        return {
          message: 'Ressource non trouvée.',
          code: 'NOT_FOUND'
        };
      case 500:
        return {
          message: 'Erreur interne du serveur. Veuillez réessayer plus tard.',
          code: 'INTERNAL_SERVER_ERROR'
        };
      case 502:
      case 503:
      case 504:
        return {
          message: 'Service temporairement indisponible. Veuillez réessayer.',
          code: 'SERVICE_UNAVAILABLE'
        };
      default:
        return {
          message: error.message || 'Une erreur inattendue s\'est produite.',
          code: 'UNKNOWN_ERROR'
        };
    }
  }

  // Non-axios errors
  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'GENERIC_ERROR'
    };
  }

  // Unknown error type
  return {
    message: 'Une erreur inattendue s\'est produite.',
    code: 'UNKNOWN_ERROR',
    details: { raw: error }
  };
};

// Error state management
export const createErrorState = (error?: unknown): ErrorState => {
  if (!error) {
    return {
      hasError: false,
      message: '',
      canRetry: false,
      retryCount: 0
    };
  }

  const apiError = parseApiError(error);
  const canRetry = isRetryableError(apiError.code);

  return {
    hasError: true,
    message: apiError.message,
    code: apiError.code,
    canRetry,
    retryCount: 0
  };
};

// Determine if an error is retryable
export const isRetryableError = (code?: string): boolean => {
  const retryableCodes = [
    'NETWORK_ERROR',
    'TIMEOUT',
    'INTERNAL_SERVER_ERROR',
    'SERVICE_UNAVAILABLE',
    'HTTP_500',
    'HTTP_502',
    'HTTP_503',
    'HTTP_504'
  ];

  return code ? retryableCodes.includes(code) : false;
};

// User-friendly error messages
export const getUserFriendlyMessage = (code?: string): string => {
  const messages: Record<string, string> = {
    'NETWORK_ERROR': 'Problème de connexion internet',
    'TIMEOUT': 'La requête a pris trop de temps',
    'UNAUTHORIZED': 'Session expirée',
    'FORBIDDEN': 'Accès non autorisé',
    'NOT_FOUND': 'Élément non trouvé',
    'CONFLICT': 'Données en conflit',
    'VALIDATION_ERROR': 'Données invalides',
    'RATE_LIMITED': 'Trop de tentatives',
    'INTERNAL_SERVER_ERROR': 'Erreur du serveur',
    'SERVICE_UNAVAILABLE': 'Service indisponible'
  };

  return messages[code || ''] || 'Erreur inattendue';
};

// Retry logic with exponential backoff
export const createRetryFunction = (
  originalFunction: () => Promise<any>,
  maxRetries: number = 3,
  baseDelay: number = 1000
) => {
  return async (retryCount: number = 0): Promise<any> => {
    try {
      return await originalFunction();
    } catch (error) {
      const apiError = parseApiError(error);

      if (retryCount < maxRetries && isRetryableError(apiError.code)) {
        const delay = baseDelay * Math.pow(2, retryCount);
        await new Promise(resolve => setTimeout(resolve, delay));
        return createRetryFunction(originalFunction, maxRetries, baseDelay)(retryCount + 1);
      }

      throw error;
    }
  };
};

// Error boundary helper
export const logError = (error: unknown, context?: string) => {
  const apiError = parseApiError(error);
  console.error(`[${context || 'Error'}]`, {
    message: apiError.message,
    code: apiError.code,
    details: apiError.details,
    timestamp: new Date().toISOString()
  });
};

// Enhanced error recovery utilities
export interface ErrorRecoveryOptions {
  maxRetries?: number;
  retryDelay?: number;
  fallbackData?: any;
  onRetry?: (attempt: number) => void;
  onFallback?: () => void;
}

export const withErrorRecovery = async <T>(
  operation: () => Promise<T>,
  options: ErrorRecoveryOptions = {}
): Promise<T> => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    fallbackData,
    onRetry,
    onFallback
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const apiError = parseApiError(error);

      // Don't retry if error is not retryable
      if (!isRetryableError(apiError.code) || attempt === maxRetries) {
        break;
      }

      // Call retry callback
      if (onRetry) {
        onRetry(attempt + 1);
      }

      // Wait before retry with exponential backoff
      const delay = retryDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // If we have fallback data, use it
  if (fallbackData !== undefined) {
    if (onFallback) {
      onFallback();
    }
    return fallbackData;
  }

  // Otherwise, throw the last error
  throw lastError;
};

// Toast notification helper
export const showErrorToast = (error: unknown, toastRef: any, context?: string) => {
  const apiError = parseApiError(error);

  toastRef.current?.show({
    severity: 'error',
    summary: 'Erreur',
    detail: apiError.message,
    life: 5000,
    closable: true
  });

  // Log for debugging
  logError(error, context);
};

export const showSuccessToast = (message: string, toastRef: any) => {
  toastRef.current?.show({
    severity: 'success',
    summary: 'Succès',
    detail: message,
    life: 3000,
    closable: true
  });
};

export const showWarningToast = (message: string, toastRef: any) => {
  toastRef.current?.show({
    severity: 'warn',
    summary: 'Attention',
    detail: message,
    life: 4000,
    closable: true
  });
};

// Network status utilities
export const isOnline = (): boolean => {
  return navigator.onLine;
};

export const createNetworkErrorHandler = (onNetworkError?: () => void) => {
  const handleOnline = () => {
    console.log('Network connection restored');
  };

  const handleOffline = () => {
    console.log('Network connection lost');
    if (onNetworkError) {
      onNetworkError();
    }
  };

  // Add event listeners
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

// Form validation error helpers
export const extractFieldErrors = (error: unknown): Record<string, string[]> => {
  const apiError = parseApiError(error);

  if (apiError.details && typeof apiError.details === 'object') {
    const fieldErrors: Record<string, string[]> = {};

    Object.entries(apiError.details).forEach(([field, messages]) => {
      if (Array.isArray(messages)) {
        fieldErrors[field] = messages;
      } else if (typeof messages === 'string') {
        fieldErrors[field] = [messages];
      }
    });

    return fieldErrors;
  }

  return {};
};

// Global error handler for unhandled promise rejections
export const setupGlobalErrorHandling = () => {
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    logError(event.reason, 'UnhandledPromiseRejection');

    // Prevent the default browser behavior
    event.preventDefault();
  });

  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    logError(event.error, 'GlobalError');
  });
};

// Enhanced error recovery with circuit breaker pattern
export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  monitoringPeriod: number;
}

export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(private options: CircuitBreakerOptions) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.options.resetTimeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.failures >= this.options.failureThreshold) {
      this.state = 'OPEN';
    }
  }

  getState() {
    return this.state;
  }
}

// Enhanced retry with jitter and backoff strategies
export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffStrategy: 'exponential' | 'linear' | 'fixed';
  jitter: boolean;
  retryCondition?: (error: unknown) => boolean;
}

export const createAdvancedRetryFunction = (
  originalFunction: () => Promise<any>,
  options: RetryOptions
) => {
  const {
    maxRetries,
    baseDelay,
    maxDelay,
    backoffStrategy,
    jitter,
    retryCondition
  } = options;

  return async (retryCount: number = 0): Promise<any> => {
    try {
      return await originalFunction();
    } catch (error) {
      // Check if we should retry this error
      if (retryCondition && !retryCondition(error)) {
        throw error;
      }

      const apiError = parseApiError(error);
      if (retryCount < maxRetries && isRetryableError(apiError.code)) {
        let delay = baseDelay;

        // Apply backoff strategy
        switch (backoffStrategy) {
          case 'exponential':
            delay = Math.min(baseDelay * Math.pow(2, retryCount), maxDelay);
            break;
          case 'linear':
            delay = Math.min(baseDelay * (retryCount + 1), maxDelay);
            break;
          case 'fixed':
            delay = baseDelay;
            break;
        }

        // Apply jitter to prevent thundering herd
        if (jitter) {
          delay = delay * (0.5 + Math.random() * 0.5);
        }

        await new Promise(resolve => setTimeout(resolve, delay));
        return createAdvancedRetryFunction(originalFunction, options)(retryCount + 1);
      }

      throw error;
    }
  };
};

// Error aggregation for batch operations
export class ErrorAggregator {
  private errors: Array<{ operation: string; error: unknown; timestamp: Date }> = [];

  addError(operation: string, error: unknown) {
    this.errors.push({
      operation,
      error,
      timestamp: new Date()
    });
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  getErrors() {
    return this.errors;
  }

  getSummary(): string {
    if (this.errors.length === 0) return 'Aucune erreur';
    if (this.errors.length === 1) {
      const apiError = parseApiError(this.errors[0].error);
      return `Erreur: ${apiError.message}`;
    }
    return `${this.errors.length} erreurs détectées`;
  }

  clear() {
    this.errors = [];
  }
}

// Enhanced fallback data management
export interface FallbackDataManager<T> {
  get(key: string): T | null;
  set(key: string, data: T): void;
  isStale(key: string, maxAge: number): boolean;
  clear(key?: string): void;
}

export const createFallbackDataManager = <T>(): FallbackDataManager<T> => {
  const storage = new Map<string, { data: T; timestamp: number }>();

  return {
    get(key: string): T | null {
      const entry = storage.get(key);
      return entry ? entry.data : null;
    },

    set(key: string, data: T): void {
      storage.set(key, { data, timestamp: Date.now() });
    },

    isStale(key: string, maxAge: number): boolean {
      const entry = storage.get(key);
      if (!entry) return true;
      return Date.now() - entry.timestamp > maxAge;
    },

    clear(key?: string): void {
      if (key) {
        storage.delete(key);
      } else {
        storage.clear();
      }
    }
  };
};

// User-friendly error messages with context
export const getContextualErrorMessage = (error: unknown, context: string): string => {
  const apiError = parseApiError(error);

  const contextMessages: Record<string, Record<string, string>> = {
    'user-management': {
      'NETWORK_ERROR': 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.',
      'UNAUTHORIZED': 'Votre session a expiré. Veuillez vous reconnecter.',
      'FORBIDDEN': 'Vous n\'avez pas les permissions nécessaires pour cette action.',
      'NOT_FOUND': 'L\'utilisateur ou le groupe demandé n\'existe pas.',
      'VALIDATION_ERROR': 'Les données saisies ne sont pas valides.',
      'CONFLICT': 'Cette action entre en conflit avec des données existantes.'
    },
    'group-management': {
      'NETWORK_ERROR': 'Impossible de charger les groupes. Vérifiez votre connexion.',
      'FORBIDDEN': 'Vous n\'avez pas les permissions pour gérer les groupes.',
      'CONFLICT': 'Ce groupe est déjà utilisé ou contient des utilisateurs.'
    },
    'permission-management': {
      'NETWORK_ERROR': 'Impossible de charger les permissions. Vérifiez votre connexion.',
      'FORBIDDEN': 'Vous n\'avez pas les permissions pour modifier les autorisations.',
      'VALIDATION_ERROR': 'Configuration de permissions invalide.'
    }
  };

  const contextualMessages = contextMessages[context] || {};
  return contextualMessages[apiError.code || ''] || apiError.message;
};
