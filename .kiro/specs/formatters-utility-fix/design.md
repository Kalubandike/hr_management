# Formatters Utility Fix and Enhancement - Design Document

## Architecture Overview

The formatters utility module serves as a centralized location for all data formatting functions used throughout the HR management application. This design focuses on fixing critical issues while maintaining backward compatibility and improving type safety.

## Current Issues Analysis

### Critical Issue: Duplicate Object Properties
```typescript
// Current problematic code in getStatusSeverity function
const statusMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  // ... other mappings
  'expire': 'danger',     // First definition
  // ... more mappings
  'expire': 'danger',     // Duplicate - overwrites first
};
```

This creates unpredictable behavior and violates JavaScript object literal rules.

## Design Solution

### 1. Status Mapping Redesign

#### Fixed Status Map Structure
```typescript
const statusMap: Record<string, StatusSeverity> = {
  // Employee statuses
  'ACTIVE': 'success',
  'INACTIVE': 'warning', 
  'TERMINATED': 'danger',
  'SUSPENDED': 'info',
  
  // Contract statuses
  'en_cours': 'success',
  'expire_contrat': 'danger',    // Renamed to avoid conflict
  'suspendu': 'warning',
  
  // Document statuses  
  'valide': 'success',
  'expire_document': 'danger',   // Renamed to avoid conflict
  'en_attente': 'warning',
  
  // Audit statuses
  'CREATE': 'success',
  'UPDATE': 'info',
  'DELETE': 'danger',
  'LOGIN': 'success',
  'LOGOUT': 'info',
  'VIEW': 'info',
  'EXPORT': 'warning',
};
```

### 2. Type Definitions

#### Core Types
```typescript
export type StatusSeverity = 'success' | 'warning' | 'danger' | 'info';

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
export type ContractStatus = 'en_cours' | 'expire_contrat' | 'suspendu';
export type DocumentStatus = 'valide' | 'expire_document' | 'en_attente';
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW' | 'EXPORT';

export interface StatusMapping {
  employee: Record<EmployeeStatus, StatusSeverity>;
  contract: Record<ContractStatus, StatusSeverity>;
  document: Record<DocumentStatus, StatusSeverity>;
  audit: Record<AuditAction, StatusSeverity>;
}
```

### 3. Enhanced Function Signatures

#### Improved getStatusSeverity Function
```typescript
/**
 * Gets the appropriate severity level for a given status
 * @param status - The status value to map
 * @param context - Optional context for disambiguation (employee, contract, document, audit)
 * @returns The corresponding severity level
 */
export const getStatusSeverity = (
  status: string, 
  context?: 'employee' | 'contract' | 'document' | 'audit'
): StatusSeverity => {
  // Implementation with context-aware mapping
};
```

#### Enhanced Currency Formatting
```typescript
/**
 * Formats currency with support for multiple currencies
 * @param amount - The amount to format
 * @param currency - Currency code (CDF, USD, EUR)
 * @param locale - Locale for formatting (default: fr-CD)
 * @returns Formatted currency string
 */
export const formatCurrency = (
  amount: number | null | undefined, 
  currency: 'CDF' | 'USD' | 'EUR' = 'CDF',
  locale: string = 'fr-CD'
): string => {
  // Enhanced implementation
};
```

### 4. Error Handling Strategy

#### Null/Undefined Safety
All formatter functions will implement consistent null/undefined handling:

```typescript
// Pattern for all formatters
export const formatExample = (input: any): string => {
  if (input === null || input === undefined) return '-';
  
  try {
    // Formatting logic
    return formattedResult;
  } catch (error) {
    console.warn(`Formatting error for input: ${input}`, error);
    return '-';
  }
};
```

### 5. Documentation Standards

#### JSDoc Template
```typescript
/**
 * Brief description of the function
 * 
 * @param paramName - Description of parameter
 * @returns Description of return value
 * @throws {Error} Description of when errors might occur
 * @example
 * ```typescript
 * const result = functionName(exampleInput);
 * console.log(result); // Expected output
 * ```
 */
```

## Implementation Plan

### Phase 1: Critical Fix
1. Fix duplicate property issue in `getStatusSeverity`
2. Resolve TypeScript compilation errors
3. Add basic type definitions

### Phase 2: Enhancement
1. Add comprehensive JSDoc documentation
2. Implement enhanced error handling
3. Add context-aware status mapping
4. Export type definitions

### Phase 3: Validation
1. Run TypeScript compilation
2. Run ESLint validation
3. Manual testing of status displays
4. Verify backward compatibility

## Backward Compatibility

### Migration Strategy
- Maintain existing function signatures
- Add optional parameters for new features
- Preserve existing return values for current usage
- Add deprecation warnings for any changed behavior

### Breaking Changes
None planned - all changes should be additive or fixes to existing bugs.

## Testing Strategy

### Unit Tests (if framework exists)
- Test all formatter functions with various inputs
- Test edge cases (null, undefined, empty strings)
- Test status severity mapping accuracy
- Test currency formatting with different currencies

### Manual Testing
- Verify status displays in employee lists
- Check contract status indicators
- Validate document status colors
- Confirm audit log action formatting

## Performance Considerations

### Optimization Opportunities
- Memoize complex formatting operations if needed
- Use efficient date/number formatting APIs
- Avoid unnecessary string concatenations

### Memory Usage
- Keep status maps as constants to avoid recreation
- Use efficient data structures for lookups

## Security Considerations

### Input Validation
- Sanitize inputs to prevent XSS in formatted outputs
- Validate currency codes and locale strings
- Handle malformed date inputs safely

## Correctness Properties

### Property 1: Status Mapping Uniqueness
**Description**: Each status value should map to exactly one severity level within its context.

**Formal Property**: For any status `s` and context `c`, `getStatusSeverity(s, c)` should return a consistent severity level.

**Test Strategy**: Property-based testing with all known status values to ensure consistent mapping.

### Property 2: Null Safety
**Description**: All formatter functions should handle null/undefined inputs gracefully without throwing exceptions.

**Formal Property**: For any formatter function `f` and input `null` or `undefined`, `f(input)` should return `'-'` or equivalent safe default.

**Test Strategy**: Test all formatters with null/undefined inputs to verify safe handling.

### Property 3: Type Safety
**Description**: All formatter functions should accept and return the correct TypeScript types.

**Formal Property**: TypeScript compilation should pass without errors for all formatter function usage.

**Test Strategy**: Compile-time verification through TypeScript compiler.

## Dependencies

### Internal Dependencies
- `@/types/user_app.ts` - For type definitions
- PrimeReact components - For severity prop types

### External Dependencies
- `Intl` API - For date and number formatting
- No additional npm packages required

## Deployment Considerations

### Build Process
- Ensure TypeScript compilation passes
- Verify tree-shaking compatibility
- Check bundle size impact (should be minimal)

### Runtime Considerations
- Functions should be lightweight and fast
- No async operations required
- Compatible with SSR if applicable

---

This design ensures the formatters utility is robust, type-safe, and maintainable while fixing the critical duplicate property issue.