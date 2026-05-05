import { AuditAction, AuditLog } from '@/types/user_app';
import axiosInstance from '@/helpers/axiosInstance';

/**
 * Utility class for logging audit events throughout the application
 */
export class AuditLogger {
  private static instance: AuditLogger;
  private currentUser: { id: number; email: string } | null = null;

  private constructor() {}

  public static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger();
    }
    return AuditLogger.instance;
  }

  /**
   * Set the current user for audit logging
   */
  public setCurrentUser(user: { id: number; email: string } | null): void {
    this.currentUser = user;
  }

  /**
   * Get client information for audit logging
   */
  private getClientInfo(): { adresse_ip?: string; user_agent?: string } {
    return {
      user_agent: navigator.userAgent,
      // IP address will be determined by the backend
    };
  }

  /**
   * Log an audit event
   */
  public async logEvent(
    action: AuditAction,
    resourceType: string,
    resourceId?: string | number,
    oldValues?: Record<string, unknown>,
    newValues?: Record<string, unknown>,
    additionalData?: Record<string, unknown>
  ): Promise<void> {
    try {
      const auditData = {
        user_id: this.currentUser?.id,
        action,
        type_ressource: resourceType,
        id_ressource: resourceId?.toString(),
        anciennes_valeurs: oldValues,
        nouvelles_valeurs: newValues,
        timestamp: new Date().toISOString(),
        ...this.getClientInfo(),
        ...additionalData,
      };

      // Send audit log to backend
      await axiosInstance.post('/api/audit-logs', {
  user_id: auditData.user_id,
  action: auditData.action,
  resource_type: auditData.type_ressource,
  resource_id: auditData.id_ressource,
  old_values: auditData.anciennes_valeurs,
  new_values: auditData.nouvelles_valeurs,
  ip_address: auditData.adresse_ip,
  user_agent: auditData.user_agent,
});
    } catch (error) {
      // Log error but don't throw to avoid breaking the main operation
      console.error('Failed to log audit event:', error);
    }
  }

  /**
   * Log a CREATE operation
   */
  public async logCreate(
    resourceType: string,
    resourceId: string | number,
    newValues: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('CREATE', resourceType, resourceId, undefined, newValues);
  }

  /**
   * Log an UPDATE operation
   */
  public async logUpdate(
    resourceType: string,
    resourceId: string | number,
    oldValues: Record<string, unknown>,
    newValues: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('UPDATE', resourceType, resourceId, oldValues, newValues);
  }

  /**
   * Log a DELETE operation
   */
  public async logDelete(
    resourceType: string,
    resourceId: string | number,
    oldValues: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('DELETE', resourceType, resourceId, oldValues, undefined);
  }

  /**
   * Log a VIEW operation
   */
  public async logView(
    resourceType: string,
    resourceId?: string | number,
    additionalData?: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('VIEW', resourceType, resourceId, undefined, undefined, additionalData);
  }

  /**
   * Log an EXPORT operation
   */
  public async logExport(
    resourceType: string,
    exportFormat: string,
    filters?: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('EXPORT', resourceType, undefined, undefined, {
      export_format: exportFormat,
      filters,
    });
  }

  /**
   * Log a LOGIN operation
   */
  public async logLogin(userId: number, email: string): Promise<void> {
    this.setCurrentUser({ id: userId, email });
    await this.logEvent('LOGIN', 'User', userId, undefined, { email });
  }

  /**
   * Log a LOGOUT operation
   */
  public async logLogout(): Promise<void> {
    if (this.currentUser) {
      await this.logEvent('LOGOUT', 'User', this.currentUser.id);
      this.setCurrentUser(null);
    }
  }

  /**
   * Log a BULK_OPERATION
   */
  public async logBulkOperation(
    resourceType: string,
    operation: string,
    affectedIds: (string | number)[],
    additionalData?: Record<string, unknown>
  ): Promise<void> {
    await this.logEvent('BULK_OPERATION', resourceType, undefined, undefined, {
      operation,
      affected_ids: affectedIds,
      count: affectedIds.length,
      ...additionalData,
    });
  }
}

// Export singleton instance
export const auditLogger = AuditLogger.getInstance();

/**
 * Higher-order function to automatically log CRUD operations
 */
export function withAuditLogging<T extends (...args: any[]) => Promise<any>>(
  operation: T,
  resourceType: string,
  action: AuditAction,
  getResourceId?: (...args: Parameters<T>) => string | number,
  getOldValues?: (...args: Parameters<T>) => Promise<Record<string, unknown>>,
  getNewValues?: (result: Awaited<ReturnType<T>>, ...args: Parameters<T>) => Record<string, unknown>
): T {
  return (async (...args: Parameters<T>) => {
    let oldValues: Record<string, unknown> | undefined;
    let resourceId: string | number | undefined;

    try {
      // Get resource ID if function provided
      if (getResourceId) {
        resourceId = getResourceId(...args);
      }

      // Get old values for UPDATE and DELETE operations
      if (getOldValues && (action === 'UPDATE' || action === 'DELETE')) {
        oldValues = await getOldValues(...args);
      }

      // Execute the original operation
      const result = await operation(...args);

      // Get new values for CREATE and UPDATE operations
      let newValues: Record<string, unknown> | undefined;
      if (getNewValues && (action === 'CREATE' || action === 'UPDATE')) {
        newValues = getNewValues(result, ...args);
      }

      // Log the audit event
      await auditLogger.logEvent(action, resourceType, resourceId, oldValues, newValues);

      return result;
    } catch (error) {
      // Log failed operation
      await auditLogger.logEvent(action, resourceType, resourceId, oldValues, undefined, {
        error: true,
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }) as T;
}

/**
 * Decorator for automatic audit logging of class methods
 */
export function AuditLog(
  resourceType: string,
  action: AuditAction,
  options?: {
    getResourceId?: (target: any, ...args: any[]) => string | number;
    getOldValues?: (target: any, ...args: any[]) => Promise<Record<string, unknown>>;
    getNewValues?: (target: any, result: any, ...args: any[]) => Record<string, unknown>;
  }
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      let oldValues: Record<string, unknown> | undefined;
      let resourceId: string | number | undefined;

      try {
        // Get resource ID if function provided
        if (options?.getResourceId) {
          resourceId = options.getResourceId(this, ...args);
        }

        // Get old values for UPDATE and DELETE operations
        if (options?.getOldValues && (action === 'UPDATE' || action === 'DELETE')) {
          oldValues = await options.getOldValues(this, ...args);
        }

        // Execute the original method
        const result = await method.apply(this, args);

        // Get new values for CREATE and UPDATE operations
        let newValues: Record<string, unknown> | undefined;
        if (options?.getNewValues && (action === 'CREATE' || action === 'UPDATE')) {
          newValues = options.getNewValues(this, result, ...args);
        }

        // Log the audit event
        await auditLogger.logEvent(action, resourceType, resourceId, oldValues, newValues);

        return result;
      } catch (error) {
        // Log failed operation
        await auditLogger.logEvent(action, resourceType, resourceId, oldValues, undefined, {
          error: true,
          error_message: error instanceof Error ? error.message : 'Unknown error',
        });
        throw error;
      }
    };

    return descriptor;
  };
}