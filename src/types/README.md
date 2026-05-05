# TypeScript Types Documentation

This directory contains all TypeScript interface definitions for the HR Management System.

## File Structure

- `user_app.ts` - Main types file containing all interface definitions
- `index.ts` - Re-exports and utility functions for type checking
- `README.md` - This documentation file

## Core Data Models

### Employee Management
- `Employe` - Complete employee information (personal, professional, contact)
- `Service` - Department/service organizational unit
- `Poste` - Position/job role within a service
- `CreateEmployeeRequest` / `UpdateEmployeeRequest` - API request types

### Contract Management
- `Contrat` - Employment contract with salary and benefits
- `HistoriqueContrat` - Contract version history
- `SalaryCalculation` - Calculated salary components
- `CreateContractRequest` / `UpdateContractRequest` - API request types

### Document Management
- `Document` - Employee documents with metadata
- `DocumentMetadata` - Document upload metadata

### User Management & RBAC
- `User` - System user account
- `Group` - RBAC group/role
- `Permission` - Individual permission
- `UserGroup` - User-group associations
- `GroupPermission` - Group-permission associations

### Audit & Logging
- `AuditLog` - System audit trail
- `Notification` - System notifications

### Utility Types
- `BaseModel` - Common fields (id, created_at, updated_at)
- `ApiResponse<T>` - Paginated API response wrapper
- Various filter interfaces for search/filtering

## Type Enumerations

### Employment Status
```typescript
type EmploymentStatus = 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
```

### Contract Types
```typescript
type ContractType = 'PERMANENT' | 'TEMPORARY' | 'INTERNSHIP' | 'CONSULTANT';
```

### Document Types
```typescript
type DocumentType = 'CONTRACT' | 'ID' | 'RESUME' | 'CERTIFICATE' | 'PERFORMANCE' | 'DISCIPLINARY' | 'MEDICAL' | 'TRAINING' | 'OTHER';
```

### Permission Actions
```typescript
type PermissionAction = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';
```

## Usage Examples

### Importing Types
```typescript
// Import specific types
import { Employe, Contrat, Document } from '@/types/user_app';

// Import with aliases
import { Employee, Contract } from '@/types';

// Import type guards
import { isEmployee, isContract } from '@/types';
```

### Type Guards
```typescript
// Runtime type checking
if (isEmployee(data)) {
  // data is now typed as Employe
  console.log(data.prenom, data.nom);
}
```

### Filter Usage
```typescript
const filters: EmployeeFilters = {
  search: 'John',
  statut_emploi: 'ACTIVE',
  page: 1,
  limit: 20
};
```

## Validation Integration

These types are designed to work with Yup validation schemas (implemented in task 2.3). Each interface corresponds to validation rules that ensure data integrity.

## Backend Alignment

All types are aligned with the Django backend models in the `rhBack` project:
- Field names match exactly with backend serializers
- Enumerations match backend choices
- Relationships are properly typed with optional includes

## Best Practices

1. **Use strict typing** - Avoid `any` types, use `unknown` for truly unknown data
2. **Leverage utility types** - Use `Partial<T>`, `Pick<T, K>`, etc. for variations
3. **Type guards** - Use provided type guards for runtime type checking
4. **Consistent naming** - Follow the established French/English naming convention
5. **Documentation** - Add JSDoc comments for complex interfaces

## Future Enhancements

- Add JSDoc documentation to interfaces
- Create more specific utility types for common patterns
- Add branded types for IDs to prevent mixing different entity IDs
- Consider using discriminated unions for polymorphic data