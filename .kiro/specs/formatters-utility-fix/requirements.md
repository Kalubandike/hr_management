# Formatters Utility Fix and Enhancement

## Overview
Fix critical code quality issues in the formatters utility module and enhance its functionality for better HR data presentation.

## Problem Statement
The current `src/utils/formatters.ts` file has a critical JavaScript object literal error where the property `'expire'` appears twice in the `getStatusSeverity` function, causing the second definition to override the first. This creates unpredictable behavior and potential bugs in status display throughout the HR application.

## User Stories

### 1. Code Quality Fix
**As a** developer  
**I want** the formatters utility to have valid JavaScript syntax  
**So that** status severity mapping works correctly and predictably

**Acceptance Criteria:**
- 1.1 Remove duplicate property keys in the `getStatusSeverity` function
- 1.2 Ensure all status mappings are unique and correctly defined
- 1.3 Maintain backward compatibility with existing status values
- 1.4 All TypeScript/ESLint errors should be resolved

### 2. Enhanced Status Mapping
**As a** HR user  
**I want** consistent and clear status indicators across the application  
**So that** I can quickly understand the state of employees, contracts, and documents

**Acceptance Criteria:**
- 2.1 Document status should have distinct mappings (valid, expired, pending)
- 2.2 Contract status should have clear severity levels
- 2.3 Employee status should use appropriate color coding
- 2.4 Audit action status should be properly categorized

### 3. Improved Type Safety
**As a** developer  
**I want** better TypeScript types for the formatters  
**So that** I can catch errors at compile time and have better IDE support

**Acceptance Criteria:**
- 3.1 Define proper union types for status values
- 3.2 Add JSDoc comments for all formatter functions
- 3.3 Export type definitions for status mappings
- 3.4 Ensure all functions handle null/undefined inputs gracefully

### 4. Enhanced Formatting Functions
**As a** HR user  
**I want** consistent and localized formatting across the application  
**So that** data is presented in a user-friendly manner

**Acceptance Criteria:**
- 4.1 Currency formatting should support multiple currencies (CDF, USD)
- 4.2 Date formatting should be consistent with French locale
- 4.3 Phone number formatting should handle Congo phone number formats
- 4.4 Address formatting should handle missing fields gracefully

## Technical Requirements

### Code Quality
- Fix duplicate object property issue in `getStatusSeverity`
- Resolve all TypeScript compilation errors
- Ensure ESLint compliance
- Add comprehensive JSDoc documentation

### Type Safety
- Define union types for all status enums
- Export type definitions for reuse
- Add proper return type annotations
- Handle edge cases (null, undefined, empty strings)

### Functionality
- Maintain all existing formatter functions
- Improve error handling and edge cases
- Add support for additional status types if needed
- Ensure consistent behavior across all formatters

## Out of Scope
- Major refactoring of the formatter architecture
- Adding new formatter functions beyond fixing existing issues
- Internationalization beyond French locale
- Performance optimizations

## Definition of Done
- [ ] All duplicate property issues resolved
- [ ] TypeScript compilation passes without errors
- [ ] ESLint passes without warnings
- [ ] All existing functionality preserved
- [ ] Type definitions exported and documented
- [ ] Unit tests pass (if they exist)
- [ ] Manual testing confirms status displays work correctly
- [ ] Code review completed

## Priority
**High** - This is a critical code quality issue that could cause runtime errors and unpredictable behavior in the HR application.