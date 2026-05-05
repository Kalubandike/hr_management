# Formatters Utility Fix and Enhancement - Tasks

## Task List

### 1. Critical Bug Fix
- [ ] 1.1 Fix duplicate 'expire' property in getStatusSeverity function
- [ ] 1.2 Rename conflicting status keys to be unique (expire_contrat, expire_document)
- [ ] 1.3 Verify TypeScript compilation passes after fix
- [ ] 1.4 Test status severity mapping works correctly

### 2. Type Safety Improvements
- [ ] 2.1 Define StatusSeverity union type
- [ ] 2.2 Define specific status enum types (EmployeeStatus, ContractStatus, etc.)
- [ ] 2.3 Add proper return type annotations to all functions
- [ ] 2.4 Export type definitions for external use
- [ ] 2.5 Add JSDoc comments with type information

### 3. Enhanced Error Handling
- [ ] 3.1 Add null/undefined safety to all formatter functions
- [ ] 3.2 Implement try-catch blocks for formatting operations
- [ ] 3.3 Add consistent fallback values ('-' for empty/invalid data)
- [ ] 3.4 Add console warnings for formatting errors

### 4. Function Enhancements
- [ ] 4.1 Enhance formatCurrency to support multiple currencies
- [ ] 4.2 Add context parameter to getStatusSeverity for disambiguation
- [ ] 4.3 Improve phone number formatting for Congo formats
- [ ] 4.4 Enhance address formatting to handle missing fields

### 5. Documentation
- [ ] 5.1 Add comprehensive JSDoc comments to all functions
- [ ] 5.2 Add usage examples in JSDoc
- [ ] 5.3 Document type definitions and their usage
- [ ] 5.4 Add inline comments for complex logic

### 6. Testing and Validation
- [ ] 6.1 Write property-based test for status mapping uniqueness
- [ ] 6.2 Write property-based test for null safety
- [ ] 6.3 Manual test status displays in employee pages
- [ ] 6.4 Manual test currency formatting in various contexts
- [ ] 6.5 Verify ESLint compliance
- [ ] 6.6 Verify TypeScript compilation

### 7. Integration Testing
- [ ] 7.1 Test status displays in EmployeesPage component
- [ ] 7.2 Test status displays in contract management
- [ ] 7.3 Test document status indicators
- [ ] 7.4 Test audit log action formatting
- [ ] 7.5 Verify backward compatibility with existing usage

## Task Details

### Task 1.1: Fix Duplicate Property Issue
**Priority**: Critical  
**Estimated Time**: 30 minutes  
**Description**: Remove the duplicate 'expire' key in the statusMap object and ensure unique keys for all status mappings.

**Implementation Steps**:
1. Identify all duplicate keys in the statusMap
2. Rename conflicting keys to be context-specific (e.g., 'expire_document', 'expire_contrat')
3. Update any references to the old key names
4. Test that status mapping works correctly

### Task 2.1: Define StatusSeverity Union Type
**Priority**: High  
**Estimated Time**: 15 minutes  
**Description**: Create a proper TypeScript union type for status severity levels.

**Implementation Steps**:
1. Define `export type StatusSeverity = 'success' | 'warning' | 'danger' | 'info';`
2. Update function signatures to use this type
3. Ensure type safety in status mapping

### Task 4.2: Add Context Parameter to getStatusSeverity
**Priority**: Medium  
**Estimated Time**: 45 minutes  
**Description**: Add optional context parameter to disambiguate status types.

**Implementation Steps**:
1. Add optional context parameter to function signature
2. Create context-specific status maps
3. Implement logic to use appropriate map based on context
4. Maintain backward compatibility for calls without context
5. Update JSDoc documentation

### Task 6.1: Property-Based Test for Status Mapping
**Priority**: Medium  
**Estimated Time**: 1 hour  
**Description**: Create property-based test to ensure status mapping uniqueness and consistency.

**Property Definition**:
```typescript
// Property: Status mapping should be deterministic and unique
forAll(statusValue: string, context?: string, (status, ctx) => {
  const result1 = getStatusSeverity(status, ctx);
  const result2 = getStatusSeverity(status, ctx);
  return result1 === result2; // Should always be the same
});
```

**Test Strategy**:
- Generate test cases with all known status values
- Test with and without context parameter
- Verify consistent results across multiple calls
- Test edge cases (empty strings, unknown statuses)

### Task 6.2: Property-Based Test for Null Safety
**Priority**: High  
**Estimated Time**: 45 minutes  
**Description**: Create property-based test to ensure all formatters handle null/undefined safely.

**Property Definition**:
```typescript
// Property: All formatters should handle null/undefined without throwing
forAll(formatterFunction: Function, () => {
  const resultNull = formatterFunction(null);
  const resultUndefined = formatterFunction(undefined);
  return resultNull === '-' && resultUndefined === '-';
});
```

**Test Strategy**:
- Test all exported formatter functions
- Verify no exceptions are thrown
- Verify consistent fallback values

## Dependencies Between Tasks

```
1.1 → 1.3 (Fix must be done before compilation test)
1.1 → 1.4 (Fix must be done before functionality test)
2.1 → 2.3 (Type definition needed before function annotations)
2.4 → 5.3 (Types must be exported before documenting)
3.1 → 6.2 (Null safety implementation before testing)
4.2 → 7.1-7.4 (Context parameter before integration testing)
5.1 → All testing tasks (Documentation should be complete before testing)
```

## Acceptance Criteria Summary

### Critical Success Factors
- [ ] No duplicate object properties in any formatter functions
- [ ] TypeScript compilation passes without errors
- [ ] ESLint passes without warnings
- [ ] All existing functionality preserved
- [ ] Status displays work correctly in UI components

### Quality Gates
- [ ] All functions have JSDoc documentation
- [ ] All functions handle null/undefined inputs safely
- [ ] Type definitions are properly exported
- [ ] Property-based tests pass
- [ ] Manual testing confirms UI components work correctly

## Risk Mitigation

### Risk: Breaking Existing Functionality
**Mitigation**: Maintain backward compatibility by keeping existing function signatures and adding optional parameters only.

### Risk: Performance Impact
**Mitigation**: Keep formatting functions lightweight and avoid complex operations. Profile if needed.

### Risk: Type Safety Issues
**Mitigation**: Use strict TypeScript settings and comprehensive type definitions.

---

**Total Estimated Time**: 6-8 hours  
**Priority**: Critical (due to duplicate property bug)  
**Dependencies**: None external, internal dependencies noted above