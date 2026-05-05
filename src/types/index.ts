// Main types export file for the HR Management System
// This file re-exports all types for easy importing throughout the application

export * from './user_app';

// Re-export commonly used types with aliases for convenience
export type {
  Employe as Employee,
  Contrat as Contract,
  Document as EmployeeDocument,
  Service as Department,
  Poste as Position,
  User as SystemUser,
  Group as RBACGroup,
  Permission as RBACPermission,
  AuditLog as SystemAuditLog,
} from './user_app';

// Export utility type guards for runtime type checking
import type { Employe, Contrat, Document, User, Group, Permission } from './user_app';

export const isEmployee = (obj: unknown): obj is Employe => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'prenom' in obj && 'nom' in obj;
};

export const isContract = (obj: unknown): obj is Contrat => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'employe_id' in obj && 'type_contrat' in obj;
};

export const isDocument = (obj: unknown): obj is Document => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'employe_id' in obj && 'document_type' in obj;
};

export const isUser = (obj: unknown): obj is User => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'email' in obj;
};

export const isGroup = (obj: unknown): obj is Group => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'code' in obj && 'name' in obj;
};

export const isPermission = (obj: unknown): obj is Permission => {
  return obj !== null && typeof obj === 'object' && 'id' in obj && 'codename' in obj && 'action' in obj;
};

// Export type constants for use in components
export const EMPLOYMENT_STATUSES = ['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED'] as const;
export const CONTRACT_TYPES = ['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT'] as const;
export const SALARY_TYPES = ['H', 'M'] as const;
export const GENDERS = ['M', 'F', 'O'] as const;
export const MARITAL_STATUSES = ['S', 'M', 'D', 'W'] as const;
export const DOCUMENT_TYPES = ['CONTRACT', 'ID', 'RESUME', 'CERTIFICATE', 'PERFORMANCE', 'DISCIPLINARY', 'MEDICAL', 'TRAINING', 'OTHER'] as const;
export const PERMISSION_ACTIONS = ['CREATE', 'READ', 'UPDATE', 'DELETE'] as const;
export const AUDIT_ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'VIEW', 'EXPORT', 'BULK_OPERATION'] as const;