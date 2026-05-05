import { auditLogger } from '@/utils/auditLogger';
import { AuditAction } from '@/types/user_app';
import { contratService, documentService, employeService, groupService, posteService, serviceService, userService } from './userAppService';

/**
 * Wrapper service that adds audit logging to CRUD operations
 */
export class AuditedService<T extends { id: number }> {
  constructor(
    public baseService: any,
    private resourceType: string
  ) {}

  async getAll(params?: Record<string, unknown>) {
    const result = await this.baseService.getAll(params);
    
    // Log view operation for bulk data access
    await auditLogger.logView(this.resourceType, undefined, {
      operation: 'list',
      filters: params,
      count: result.results?.length || result.length,
    });
    
    return result;
  }

  async getById(id: number) {
    const result = await this.baseService.getById(id);
    
    // Log view operation
    await auditLogger.logView(this.resourceType, id);
    
    return result;
  }

  async create(data: Partial<T>) {
    const result = await this.baseService.create(data);
    
    // Log create operation
    await auditLogger.logCreate(this.resourceType, result.id, {
      ...data,
      created_id: result.id,
    });
    
    return result;
  }

  async update(id: number, data: Partial<T>) {
    // Get old values before update
    let oldValues: Record<string, unknown> = {};
    try {
      const oldEntity = await this.baseService.getById(id);
      oldValues = { ...oldEntity };
    } catch (error) {
      // If we can't get old values, continue with update
      console.warn(`Could not retrieve old values for ${this.resourceType} ${id}:`, error);
    }

    const result = await this.baseService.update(id, data);
    
    // Log update operation
    await auditLogger.logUpdate(this.resourceType, id, oldValues, {
      ...data,
      updated_id: id,
    });
    
    return result;
  }

  async delete(id: number) {
    // Get entity data before deletion
    let oldValues: Record<string, unknown> = {};
    try {
      const entity = await this.baseService.getById(id);
      oldValues = { ...entity };
    } catch (error) {
      // If we can't get entity data, continue with deletion
      console.warn(`Could not retrieve entity data for ${this.resourceType} ${id}:`, error);
    }

    await this.baseService.delete(id);
    
    // Log delete operation
    await auditLogger.logDelete(this.resourceType, id, oldValues);
  }

  // Proxy other methods to base service
  [key: string]: any;
}

/**
 * Create an audited version of a service
 */
export function createAuditedService<T extends { id: number }>(
  baseService: any,
  resourceType: string
): AuditedService<T> {
  const auditedService = new AuditedService<T>(baseService, resourceType);
  
  // Proxy all other methods to the base service
  return new Proxy(auditedService, {
    get(target, prop, receiver) {
      if (prop in target) {
        return Reflect.get(target, prop, receiver);
      }
      
      // For methods not in AuditedService, delegate to baseService
      const baseMethod = target.baseService[prop];
      if (typeof baseMethod === 'function') {
        return function (...args: any[]) {
          return baseMethod.apply(target.baseService, args);
        };
      }
      
      return Reflect.get(target.baseService, prop, receiver);
    }
  });
}

/**
 * Decorator to add audit logging to service methods
 */
export function AuditServiceMethod(
  resourceType: string,
  action: AuditAction,
  options?: {
    getResourceId?: (...args: any[]) => string | number;
    getOldValues?: (...args: any[]) => Promise<Record<string, unknown>>;
    getNewValues?: (result: any, ...args: any[]) => Record<string, unknown>;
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
          resourceId = options.getResourceId(...args);
        }

        // Get old values for UPDATE and DELETE operations
        if (options?.getOldValues && (action === 'UPDATE' || action === 'DELETE')) {
          oldValues = await options.getOldValues(...args);
        }

        // Execute the original method
        const result = await method.apply(this, args);

        // Get new values for CREATE and UPDATE operations
        let newValues: Record<string, unknown> | undefined;
        if (options?.getNewValues && (action === 'CREATE' || action === 'UPDATE')) {
          newValues = options.getNewValues(result, ...args);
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

/**
 * Utility function to wrap existing services with audit logging
 */
export const auditedServices = {
  // Employee service with audit logging
  employee: createAuditedService(
    employeService,
    'Employee'
  ),
  
  // Contract service with audit logging
  contract: createAuditedService(
    contratService,
    'Contract'
  ),
  
  // Document service with audit logging
  document: createAuditedService(
    documentService,
    'Document'
  ),
  
  // Service service with audit logging
  service: createAuditedService(
    serviceService,
    'Service'
  ),
  
  // Position service with audit logging
  position: createAuditedService(
    posteService,
    'Position'
  ),
  
  // User service with audit logging
  user: createAuditedService(
    userService,
    'User'
  ),
  
  // Group service with audit logging
  group: createAuditedService(
    groupService,
    'Group'
  ),
};

/**
 * Bulk operation audit logging
 */
export async function logBulkOperation(
  resourceType: string,
  operation: string,
  affectedIds: (string | number)[],
  additionalData?: Record<string, unknown>
) {
  await auditLogger.logBulkOperation(resourceType, operation, affectedIds, additionalData);
}

/**
 * Export operation audit logging
 */
export async function logExportOperation(
  resourceType: string,
  exportFormat: string,
  filters?: Record<string, unknown>,
  recordCount?: number
) {
  await auditLogger.logExport(resourceType, exportFormat, {
    ...filters,
    record_count: recordCount,
  });
}