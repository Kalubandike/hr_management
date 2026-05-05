# HR Management System - Frontend

## Overview

This is the frontend application for the HR Management System, built with React, TypeScript, and Vite. The application provides a comprehensive interface for managing human resources, including employee management, payroll processing, and administrative functions.

## Architecture

### Modular Route Structure

The application follows a modular architecture with separate route definitions for different functional areas:

#### HR Module (`/hr`)
The HR module is now completely modularized with its own route definitions and layout:
- **Dedicated HR Layout**: `HRLayout.tsx` provides consistent navigation and structure
- **Modular Routes**: HR routes are defined in `routes/hr/hr_routes.tsx` and imported into the main admin routes
- **Feature-based Organization**: Each HR feature (employees, contracts, documents) has its own page directory

#### Route Integration
- Admin routes now import and integrate HR routes using the spread operator
- This allows for better separation of concerns and easier maintenance
- Each module can be developed and tested independently

### Component Architecture

#### Service Layer
- **API Services**: Centralized API communication through service classes
- **Custom Hooks**: React hooks for data management and state synchronization
- **Type Safety**: Full TypeScript integration with comprehensive type definitions

#### UI Components
- **Reusable Components**: Shared components for common functionality
- **Module-specific Components**: Specialized components for HR features
- **Dialog Components**: Modal dialogs for CRUD operations (ServiceDialog, PosteDialog)
- **Navigation Components**: Enhanced sidebar navigation with active state management using React Router's NavLink
- **Sidebar Components**: Modular sidebar system with `SidebarItems` for simple menu structures and `SidebarCatItems` for categorized navigation
- **Security Components**: Route protection through `ProtectedRoute` component with permission, group, and module-based access control

## Features

### Modular HR Management System

The application now features a fully modular HR management system with dedicated routing and components:

#### HR Management Module (`/hr`)
- **Employee Management**: Complete CRUD operations with dedicated pages for listing, creation, and editing
- **Contract Management**: Full contract lifecycle management with detailed views
- **Document Management**: File upload, categorization, and expiry tracking
- **Service & Position Configuration**: Organizational structure management with dialog-based CRUD
- **User Account Management**: System user management with role-based permissions
- **Audit Logging**: Comprehensive audit trail with filtering and search capabilities
- **HR Dashboard**: Overview dashboard with statistics and quick actions

#### Core User Management (`user_app`)
- **Employee Management**: Complete CRUD operations for employee records with 25+ fields
- **Service & Position Management**: Organizational structure management
- **Contract Management**: Employee contract lifecycle management
- **Document Management**: Employee document storage and tracking
- **User Account Management**: System user accounts linked to employees
- **Audit Logging**: Complete audit trail for all system actions

#### HR Management
- **Leave Management**: Leave request processing and calendar management
- **Employee Dashboard**: Comprehensive employee information overview
- **Organizational Structure**: Service and position hierarchy management

#### Administration
- **User Profile Management**: Personal profile and settings management
- **System Configuration**: Application-wide settings and parameters
- **Modular Integration**: Seamless integration with HR module through shared routing

## Type Definitions

The application uses comprehensive TypeScript interfaces for type safety:

### Core Entities

#### Employee (`Employe`)
- Personal information (name, birth date, gender, marital status)
- Contact information (personal/professional email, phone numbers)
- Address information (complete address with city, province, postal code)
- Employment details (position, supervisor, hire date, employment status)
- Financial information (bank details, INSS number)
- Family information (number of children, spouse name)
- Emergency contact information

#### Contract (`Contrat`)
- Contract type (permanent, temporary, internship, consultant)
- Salary structure (base salary, allowances, benefits)
- Insurance and contribution rates
- Contract duration and status

#### Service & Position (`Service`, `Poste`)
- Organizational hierarchy
- Service codes and descriptions
- Position assignments and relationships

#### Document Management (`Document`)
- Document categorization (contract, ID, resume, certificates, etc.)
- File storage and metadata
- Expiry date tracking
- Upload history

#### User Management (`User`)
- System authentication
- Role-based permissions
- Employee linkage
- Activity tracking

#### Audit Trail (`AuditLog`)
- Complete action logging
- User activity tracking
- Resource change history
- IP and user agent tracking

### Dropdown Options

The system provides predefined options for:
- Gender selection (Male, Female, Other)
- Marital status (Single, Married, Divorced, Widowed)
- Employment status (Active, Inactive, Terminated, Suspended)
- Contract types (Permanent, Temporary, Internship, Consultant)
- Salary types (Hourly, Monthly)
- Document types (Contract, ID, Resume, Certificate, etc.)

## Navigation System

### Sidebar Components

The application features a dual sidebar navigation system to accommodate different layout needs:

#### SidebarItems Component
- **Purpose**: Simple sidebar navigation for basic menu structures
- **Use Case**: Ideal for modules with flat menu hierarchies
- **Features**:
  - Dynamic icon loading from react-icons/bs
  - Active state management with React Router's NavLink
  - Responsive design with hover effects
  - Error handling for missing icons
  - Consistent styling with CSS custom properties

#### SidebarCatItems Component  
- **Purpose**: Categorized sidebar navigation for complex menu structures
- **Use Case**: Perfect for modules with grouped menu items (like HR module)
- **Features**:
  - Timeline-based categorization
  - Hierarchical menu organization
  - Advanced active state detection
  - Section-based grouping with icons

#### Implementation Example

```typescript
// Simple sidebar usage
const menu = {
  title: "Administration",
  iconName: "BsGear",
  items: [
    {
      label: "Services",
      path: "/admin/services/",
      iconName: "BsCaretRight",
    },
    // ... more items
  ],
};

<SidebarItems menu={menu} />
```

```typescript
// Categorized sidebar usage
const timeline = [
  {
    title: "Dashboard",
    iconName: "BsSpeedometer2",
    items: [
      {
        label: "HR Dashboard",
        path: "/hr/",
        iconName: "BsCaretRight",
      },
    ],
  },
  // ... more categories
];

<SidebarCatItems 
  title="Human Resources"
  iconName="BsPeople"
  timeline={timeline}
/>
```

## Authentication System

### Current Status: FULLY FUNCTIONAL

The authentication system has been successfully restored and is now fully operational after resolving critical compilation issues. The system provides comprehensive user authentication and authorization capabilities.

### Architecture Overview

The authentication system provides:

#### Core Features
- **JWT Token Management**: Automatic token refresh and secure storage
- **Role-Based Access Control**: Super admin, system admin, and staff role differentiation
- **Dynamic Menu Access Control**: Menu generation based on real-time user permissions
- **User Profile Management**: Complete user profile with organizational data
- **Permission System**: Granular permission checking for resources and actions
- **Group Management**: User group assignments and bulk operations
- **Audit Integration**: Authentication events are logged for security tracking

#### Context Structure
The `AuthContext` provides:
- **User Authentication State**: Current user profile and authentication status
- **Permission Checking**: `hasPermission(resource, action)` method for access control
- **Role Validation**: Methods to check user roles and group membership
- **Menu Access Configuration**: Dynamic menu generation based on user permissions
- **Token Management**: Automatic JWT token refresh and secure storage
- **Cache Management**: Optimized data fetching with appropriate cache strategies

#### Recent Improvements (February 2026)
- **Fixed Compilation Issues**: Resolved all TypeScript syntax errors and duplicate definitions
- **Enhanced Permission System**: Improved permission checking with proper user data integration
- **Dynamic Menu Control**: Menu items now properly show/hide based on actual user permissions
- **Better Error Handling**: Improved error handling in authentication queries
- **Code Quality**: Cleaned up duplicate code and improved function organization

#### Integration Points
- **API Services**: Integrates with backend authentication endpoints
- **Route Protection**: Provides guards for protected routes through `ProtectedRoute` component
- **Component Authorization**: Enables conditional rendering based on permissions
- **Navigation**: Powers dynamic menu generation and access control

### Route Protection System

The application includes a comprehensive route protection system through the `ProtectedRoute` component:

#### ProtectedRoute Component
**Location**: `src/components/ProtectedRoute.tsx`

**Features**:
- **Permission-Based Access**: Checks specific resource and action permissions
- **Group-Based Access**: Validates user group membership
- **Module-Based Access**: Controls access to entire application modules
- **Super Admin Override**: Super admins bypass all restrictions
- **Flexible Fallback**: Configurable redirect paths and access denied pages
- **User-Friendly Errors**: Custom access denied page with clear messaging

**Usage Examples**:
```typescript
// Protect route with specific permission
<ProtectedRoute 
  requiredPermission={{ resource: 'employee', action: 'CREATE' }}
>
  <EmployeeCreatePage />
</ProtectedRoute>

// Protect route with group membership
<ProtectedRoute requiredGroups={['HR_MANAGERS', 'ADMIN']}>
  <HRDashboard />
</ProtectedRoute>

// Protect route with module access
<ProtectedRoute requiredModule="user_management">
  <UserManagementPage />
</ProtectedRoute>

// Custom fallback behavior
<ProtectedRoute 
  requiredPermission={{ resource: 'payroll', action: 'READ' }}
  fallbackPath="/dashboard"
  showAccessDenied={false}
>
  <PayrollPage />
</ProtectedRoute>
```

**Props Interface**:
- `children`: React components to render if access is granted
- `requiredPermission`: Object with `resource` and `action` properties
- `requiredGroups`: Array of group codes that grant access
- `requiredModule`: Module name that user must have access to
- `fallbackPath`: Redirect path when access is denied (default: '/')
- `showAccessDenied`: Whether to show access denied page or redirect (default: true)

**Access Denied Page**:
- Professional error message with lock icon
- Clear explanation of access restrictions
- Contact administrator guidance
- Return to home button for easy navigation
- Responsive design with proper styling

### Required Fixes

The authentication system requires immediate attention to resolve compilation errors before it can be used. See the "Critical Issues" section above for detailed information about the required fixes.

## Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: PrimeReact with custom Tailwind CSS styling
- **Routing**: React Router v6
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS with custom design system
- **Maps**: Mapbox GL JS with geocoding
- **Charts**: Highcharts integration
- **Internationalization**: react-i18next

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── hr/             # HR-specific components (ServiceDialog, PosteDialog)
│   └── ProtectedRoute.tsx # Route protection component with RBAC
├── contexts/           # React contexts (Auth, Sidebar)
├── hooks/              # Custom React hooks
│   └── useUserApp.ts   # User app data management hooks
├── layouts/            # Layout components
│   ├── HRLayout.tsx    # HR module layout
│   ├── SidebarItems.tsx # Simple sidebar navigation component
│   └── SitebarCatItems.tsx # Enhanced categorized sidebar navigation with NavLink
├── pages/              # Page components
│   ├── admin/          # Admin module pages
│   │   ├── example/    # Administration layout example
│   │   └── profil/     # User profile pages
│   └── hr/             # HR module pages
│       ├── audit/      # Audit logs management
│       ├── config/     # Configuration (Services, Positions)
│       ├── contracts/  # Contract management
│       ├── dashboard/  # HR dashboard
│       ├── documents/  # Document management
│       ├── employees/  # Employee management
│       └── users/      # User management
├── routes/             # Route configurations
│   ├── admin/          # Admin route definitions
│   └── hr/             # HR route definitions
├── services/           # API service layers
│   └── userAppService.ts # User app API services
├── store/              # Redux store and actions
├── types/              # TypeScript type definitions
│   └── user_app.ts     # User app type definitions
└── utils/              # Utility functions
    └── formatters.ts   # Data formatting utilities
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Configuration

### Environment Variables
Configure the following environment variables:
- `VITE_API_BASE_URL`: Backend API base URL
- `VITE_MAPBOX_TOKEN`: Mapbox access token for map features

### Styling
The application uses a custom design system built on Tailwind CSS with:
- Light/dark mode support
- Custom color palette
- PrimeReact component theming
- Responsive design utilities

### Routing Structure

The application uses a hierarchical routing structure:

```
/admin                  # Admin layout wrapper
├── /                   # Admin home page
├── /profil             # User profile management
└── /hr                 # HR module (imported from hr_routes.tsx)
    ├── /               # HR dashboard
    ├── /employees      # Employee management
    │   ├── /           # Employee list
    │   ├── /create     # New employee form
    │   ├── /:id        # Employee details
    │   └── /:id/edit   # Edit employee form
    ├── /contracts      # Contract management
    │   ├── /           # Contract list
    │   ├── /create     # New contract form
    │   ├── /:id        # Contract details
    │   └── /:id/edit   # Edit contract form
    ├── /documents      # Document management
    │   ├── /           # Document list
    │   └── /upload     # Document upload
    ├── /config         # Configuration
    │   ├── /services   # Service management
    │   └── /positions  # Position management
    ├── /users          # User management
    │   ├── /           # User list
    │   ├── /create     # New user form
    │   └── /:id/edit   # Edit user form
    └── /audit          # Audit logs
        └── /           # Audit log list
```

## API Integration

The frontend integrates with the Django REST API backend for:
- Employee data management
- Payroll processing
- Document management
- User authentication and authorization
- Audit logging

## Recent Updates

## Recent Updates

### AuthContext Permission System Refactoring (February 2026)
- **✅ RESOLVED**: Fixed critical compilation errors in AuthContext component
- **Permission System Enhancement**: Refactored permission checking to support dynamic user data
- **Code Structure Improvement**: Cleaned up duplicate code and improved function organization
- **Type Safety Restoration**: Restored proper TypeScript interfaces and removed `any` types
- **Menu Access Integration**: Enhanced menu access control with proper permission checking

**Technical Details**:
- **File Modified**: `src/contexts/AuthContext.tsx`
- **Key Changes**:
  - Moved `hasPermission` function definition before query usage to fix dependency issues
  - Updated permission checking calls to pass `userData` parameter consistently
  - Removed duplicate code blocks and interface definitions
  - Cleaned up malformed code structure and syntax errors
  - Restored proper TypeScript syntax throughout the component

**Permission System Improvements**:
- **Dynamic Permission Checking**: Permission checks now properly use current user data
- **Menu Access Control**: Menu items now correctly show/hide based on user permissions
- **Consistent API**: All permission checks follow the same pattern with `userData` parameter
- **Better Error Handling**: Improved error handling in permission queries

**Code Quality Fixes**:
- **Removed Duplicates**: Eliminated duplicate interface definitions and function declarations
- **Fixed Syntax Errors**: Resolved all TypeScript compilation errors
- **Improved Structure**: Better organization of helper functions and context logic
- **Type Safety**: Restored proper TypeScript types and interfaces

**Impact**: 
- **Build Success**: Application now compiles and runs successfully
- **Authentication Functional**: User authentication and authorization working properly
- **Navigation Working**: Sidebar and layout components can properly determine user permissions
- **Development Unblocked**: Development work can now proceed normally
- **Security Enhanced**: Proper permission-based access control throughout the application

**Components Now Functional**:
- `src/pages/admin/administration/layout.tsx` - Can properly import and use `useAuth`
- `src/pages/admin/hr/layout.tsx` - Can properly import and use `useAuth`
- `src/layouts/Sidebar.tsx` - Can properly import and use `useAuth`
- All components requiring authentication context now work correctly

### Sidebar Navigation System Refactoring (February 2026)
- **⚠️ CRITICAL ISSUE**: Major refactoring of Sidebar component with incomplete implementation
- **Menu Structure Changes**: Modified menu access pattern from `menuAccess` to `menu_access`
- **Property Name Updates**: Changed from `module_descr` to `module` and `nom_route` to `route`
- **Type Safety Degradation**: Replaced TypeScript interfaces with `any` types
- **Compilation Errors**: Multiple syntax errors and incomplete code blocks

**Technical Details**:
- **File Modified**: `src/layouts/Sidebar.tsx`
- **Breaking Changes**:
  - Menu access array renamed from `menuAccess` to `menu_access`
  - Module property changed from `module_descr` to `module`
  - Route property changed from `nom_route` to `route`
  - Filter condition changed from `"Administration"` to `"administration"`
  - Type annotations changed from specific interfaces to `any`

**Critical Issues Introduced**:
1. **Incomplete Code Block**: Lines 46-52 contain malformed code with syntax errors
2. **Duplicate Function Definitions**: Multiple function definitions causing conflicts
3. **Undefined Variables**: References to `setLocale` function that doesn't exist
4. **Missing Imports**: AuthContext import still failing
5. **Type Safety Loss**: Replaced proper TypeScript types with `any`

**Impact**: 
- **Build Failure**: Application cannot compile due to syntax errors
- **Navigation Broken**: Menu rendering will fail due to property name mismatches
- **Type Safety Lost**: Removed TypeScript benefits by using `any` types
- **Functionality Degraded**: Multiple functions duplicated and incomplete

**Priority**: **CRITICAL** - This is a blocking issue that prevents the application from building and running.

### Route Protection System Implementation (February 2026)
- **New Security Component**: Added `ProtectedRoute` component for comprehensive route protection
- **Multi-Level Access Control**: Supports permission-based, group-based, and module-based access restrictions
- **Super Admin Override**: Super administrators automatically bypass all access restrictions
- **Flexible Configuration**: Configurable fallback paths and access denied behavior
- **User-Friendly Error Handling**: Professional access denied page with clear messaging and navigation options

**Technical Details**:
- **File Added**: `src/components/ProtectedRoute.tsx`
- **Integration**: Works with existing `usePermissions` hook for access control
- **Features**:
  - Permission checking with resource and action validation
  - Group membership validation with support for multiple groups
  - Module access control for feature-level restrictions
  - Configurable redirect behavior (show access denied page or redirect)
  - Responsive access denied page with professional styling

**Usage Patterns**:
```typescript
// Permission-based protection
<ProtectedRoute requiredPermission={{ resource: 'employee', action: 'CREATE' }}>
  <EmployeeCreatePage />
</ProtectedRoute>

// Group-based protection
<ProtectedRoute requiredGroups={['HR_MANAGERS', 'ADMIN']}>
  <HRDashboard />
</ProtectedRoute>

// Module-based protection
<ProtectedRoute requiredModule="user_management">
  <UserManagementPage />
</ProtectedRoute>
```

**Impact**: 
- Provides comprehensive security layer for all application routes
- Enables fine-grained access control based on user permissions and roles
- Improves user experience with clear access denied messaging
- Supports flexible security policies across different application modules
- Maintains security best practices with proper fallback handling

### UserFormPage Critical Compilation Failure (February 2026)
- **⚠️ CRITICAL ISSUE**: UserFormPage component has multiple compilation errors preventing build
- **Build Failure**: Application cannot compile or run due to syntax errors in user management form
- **Incomplete Refactoring**: Component appears to be in middle of refactoring process with undefined variables
- **User Management Broken**: Cannot create or edit user accounts until fixed

**Technical Details**:
- **File Affected**: `src/pages/admin/administration/users/UserFormPage.tsx`
- **Primary Issue**: Missing comma in mutation definition causing syntax error
- **Secondary Issues**: Multiple undefined variables, unused imports, incomplete component structure
- **Impact**: Complete build failure, user management functionality unavailable

**Immediate Action Required**:
1. Fix syntax error on line 85 (missing comma after onError function)
2. Complete the refactoring process by defining all referenced variables
3. Remove unused imports and clean up component structure
4. Test user creation and editing functionality

**Priority**: **CRITICAL** - Must be fixed before any deployment or further development.

### User Management Hooks Enhancement (February 2026)
- **New React Hooks Added**: Extended `useUserApp.ts` with comprehensive user management hooks
- **Group Management**: Added `useGroups()` hook for managing user groups with full CRUD operations
- **Permission Management**: Added `usePermissions()` hook for read-only permission queries with resource filtering
- **User-Group Relations**: Added `useUserGroups()` hook for managing user-group assignments with bulk operations
- **Group Permissions**: Added `useGroupPermissions()` hook for managing group permission assignments
- **Enhanced User Management**: Completed `useUsers()` hook with full CRUD operations and error handling

**Technical Details**:
- **File Modified**: `src/hooks/useUserApp.ts`
- **New Hooks Added**:
  - `useGroups()` - Complete group management with create, update, delete operations
  - `usePermissions(resource?)` - Read-only permission queries with optional resource filtering
  - `useUserGroups(userId?, groupId?)` - User-group relationship management with bulk assignment support
  - `useGroupPermissions(groupId?)` - Group permission management with grant/revoke operations
  - `useUsers()` - Complete user account management with CRUD operations

**Features**:
- **Comprehensive Error Handling**: All hooks include proper error handling with toast notifications
- **Query Optimization**: Appropriate cache times for different data types (groups: 10min, permissions: 30min)
- **Bulk Operations**: Support for bulk user-group assignments
- **Flexible Filtering**: Permission queries can be filtered by resource type
- **Loading States**: All hooks provide loading, creating, updating, and deleting states
- **Cache Management**: Automatic query invalidation for data consistency

**Usage Examples**:
```typescript
// Group management
const { groups, createGroup, updateGroup, deleteGroup, isLoading } = useGroups();

// Permission queries with resource filtering
const { permissions } = usePermissions('user_management');

// User-group relationship management
const { userGroups, assignUserToGroup, bulkAssignUsers, removeUserFromGroup } = useUserGroups();

// Group permission management
const { groupPermissions, grantPermissionToGroup, revokePermissionFromGroup } = useGroupPermissions(groupId);

// Complete user management
const { users, createUser, updateUser, deleteUser } = useUsers();
```

**Impact**: 
- Enables complete user management functionality in the frontend
- Provides foundation for role-based access control (RBAC) implementation
- Supports advanced user administration features
- Maintains consistency with existing hook patterns
- Enhances security through proper permission management

### Service Layer Enhancement (February 2026)
- **HistoriqueContrat Service Completion**: Completed the `historiqueContratService` in `userAppService.ts`
- **New Method Added**: Added `getByEmploye` method to retrieve contract history by employee ID
- **API Integration**: Enhanced contract history tracking with employee-based filtering
- **Service Consistency**: All CRUD services now have complete method implementations

**Technical Details**:
- **File Modified**: `src/services/userAppService.ts`
- **Method Added**: `getByEmploye(employeId: number)` - Retrieves contract history for a specific employee
- **API Endpoint**: Uses `API_ENDPOINTS.HISTORIQUE_CONTRATS` with `contrat_id__employe_id` parameter
- **Service Pattern**: Follows the established service pattern for related entity queries

**Impact**: 
- Enables tracking of all contract changes for individual employees
- Supports employee detail views with complete contract history
- Provides data foundation for employee contract timeline features
- Maintains consistency with other service implementations

**Usage Example**:
```typescript
// Get contract history for a specific employee
const employeeContractHistory = await historiqueContratService.getByEmploye(employeeId);

// Get contract history for a specific contract
const contractHistory = await historiqueContratService.getByContrat(contratId);
```

### Sidebar Navigation Development Update (February 2026)
- **Development Mock Data**: Added temporary mock menu access array to Sidebar component for development purposes
- **Duplicate Menu Structure**: The sidebar now contains both the original `menu_access` array and a new `mockMenuAccess` array
- **Development Context**: This appears to be temporary development data for testing navigation functionality
- **Code Cleanup Needed**: The duplicate menu structure should be consolidated once development is complete

**Technical Details**:
- Added `mockMenuAccess` array with 7 menu modules (dashboard, analytics, users, inventory, sales, finance, settings)
- Each module includes icon references, paths, and route definitions
- Maintains same structure as original `menu_access` but with different content
- Located in `src/layouts/Sidebar.tsx` starting at line 33

**Impact**: 
- No functional impact on current application as the mock data is not actively used
- Increases bundle size slightly due to duplicate data
- May cause confusion during development

**Recommendation**: 
- Remove `mockMenuAccess` array once development testing is complete
- Consolidate menu structure to use single source of truth
- Consider extracting menu configuration to separate configuration file

### Sidebar Navigation System Refactoring (February 2026)
- **⚠️ CRITICAL ISSUE**: Major refactoring of Sidebar component with incomplete implementation
- **Menu Structure Changes**: Modified menu access pattern from `menuAccess` to `menu_access`
- **Property Name Updates**: Changed from `module_descr` to `module` and `nom_route` to `route`
- **Type Safety Degradation**: Replaced TypeScript interfaces with `any` types
- **Compilation Errors**: Multiple syntax errors and incomplete code blocks

**Technical Details**:
- **File Modified**: `src/layouts/Sidebar.tsx`
- **Breaking Changes**:
  - Menu access array renamed from `menuAccess` to `menu_access`
  - Module property changed from `module_descr` to `module`
  - Route property changed from `nom_route` to `route`
  - Filter condition changed from `"Administration"` to `"administration"`
  - Type annotations changed from specific interfaces to `any`

**Critical Issues Introduced**:
1. **Incomplete Code Block**: Lines 46-52 contain malformed code with syntax errors
2. **Duplicate Function Definitions**: Multiple function definitions causing conflicts
3. **Undefined Variables**: References to `setLocale` function that doesn't exist
4. **Type Safety Loss**: Replaced proper TypeScript types with `any`

**Impact**: 
- **Build Failure**: Application cannot compile due to syntax errors
- **Navigation Broken**: Menu rendering will fail due to property name mismatches
- **Type Safety Lost**: Removed TypeScript benefits by using `any` types
- **Functionality Degraded**: Multiple functions duplicated and incomplete

**Priority**: **CRITICAL** - This is a blocking issue that prevents the application from building and running.

### Navigation Route Fix (February 2026)
- **Navigation Correction**: Fixed administration route for non-super admin users
- **Route Update**: Changed default administration route from `/administration/profil/` to `/administration/services/`
- **User Experience**: Non-super admin users now properly navigate to the services management page
- **Consistency**: Aligns with the actual available administration pages for regular users

**Technical Details**:
- **File Modified**: `src/layouts/Sidebar.tsx`
- **Change**: Updated the ternary operator for non-super admin navigation
- **Before**: `isSuperAdmin ? "/administration/" : "/administration/profil/"`
- **After**: `isSuperAdmin ? "/administration/" : "/administration/services/"`

**Impact**: 
- Fixes navigation issue where non-super admin users were directed to a non-existent profile page
- Ensures proper access to the services management functionality
- Improves user experience by directing users to an accessible and relevant page

**User Roles Affected**:
- **Super Admin Users**: No change - still navigate to `/administration/` (main admin dashboard)
- **Regular Admin Users**: Now properly navigate to `/administration/services/` (services management page)

### Administration Routes Refactoring (February 2026)
- **⚠️ BREAKING CHANGE**: Removed HR-related imports from administration routes
- **Code Cleanup**: Eliminated unused imports for `HRLayout`, `HRDashboard`, and employee pages
- **Route Simplification**: Streamlined administration routes to focus on configuration and admin functions
- **⚠️ CRITICAL ISSUES**: Multiple compilation errors due to incorrect import paths
- **Action Required**: Import paths and route structure need immediate fixes

**Impact**: The administration routes (`src/routes/admin/administration/administration_routes.tsx`) currently has multiple compilation errors:
- Import paths pointing to non-existent `/pages/administration/` directories
- Pages are actually located in `/pages/hr/` directories
- Route structure formatting issues
- TypeScript compilation will fail completely
- Admin module navigation completely broken

**Files Affected**:
- `src/routes/admin/administration/administration_routes.tsx` - Multiple import path errors

**Immediate Fixes Required**:
```typescript
// Fix these import paths:
import ServicesPage from '@/pages/hr/config/ServicesPage';
import PostesPage from '@/pages/hr/config/PostesPage';
import UsersPage from '@/pages/hr/users/UsersPage';
import UserFormPage from '@/pages/hr/users/UserFormPage';
import AuditLogsPage from '@/pages/hr/audit/AuditLogsPage';
```

**Additional Issues**:
- Route structure has inconsistent indentation and missing proper nesting
- Configuration routes are not properly nested under a `config` path
- Unused React import should be removed

**Recommendation**: This change appears to be incomplete and requires immediate attention to restore functionality. The entire administration routes file needs to be reviewed and corrected.

### Navigation Component Enhancement (February 2026)
- **New SidebarItems Component**: Added a new simplified sidebar navigation component for basic menu structures
- **Dual Navigation System**: Now supports both simple (`SidebarItems`) and categorized (`SidebarCatItems`) navigation patterns
- **Improved Active State Handling**: Both components use React Router's `NavLink` for better active state detection
- **Enhanced Visual Feedback**: Added smooth transitions and improved styling for navigation items
- **CSS Variable Integration**: Updated to use CSS custom properties for consistent theming
- **Better Accessibility**: Improved navigation components with proper active state indicators
- **Responsive Design**: Enhanced navigation styling with better hover and active states
- **Icon Integration**: Dynamic icon loading from react-icons/bs with error handling for missing icons

### Routing Architecture Refactor (February 2026)
- **Modular Route Structure**: HR routes are now separated into their own module (`routes/hr/hr_routes.tsx`)
- **Cleaner Admin Routes**: Removed redundant HR route definitions from admin routes
- **Better Separation of Concerns**: Each functional area now has its own route configuration
- **Improved Maintainability**: Easier to add new features and modify existing routes
- **Consistent Layout Structure**: Dedicated HR layout with proper navigation and permissions

### Type System Enhancement (February 2026)
- Added comprehensive TypeScript interfaces for all user app entities
- Implemented strict type checking for employee management
- Enhanced contract and document type definitions
- Added audit logging type support
- Improved dropdown option type safety

## Development Guidelines

- Use TypeScript for all new components
- Follow the established naming conventions
- Implement proper error handling
- Add appropriate loading states
- Ensure responsive design
- Write unit tests for critical functionality

## Troubleshooting

### Recently Resolved Issues

#### ✅ AuthContext Critical Compilation Errors (RESOLVED - February 2026)
**File**: `src/contexts/AuthContext.tsx`

**Status**: **RESOLVED** - All compilation errors have been fixed and the authentication system is now fully functional.

**Issues That Were Fixed**:
- **Duplicate Interface Definitions**: Removed duplicate `AuthContextType` interfaces
- **Syntax Errors**: Fixed malformed function declarations and incomplete code blocks
- **Permission System**: Enhanced permission checking with proper user data integration
- **Code Structure**: Cleaned up duplicate code and improved organization
- **Type Safety**: Restored proper TypeScript interfaces throughout

**Result**: 
- Application now compiles and runs successfully
- Authentication system is fully functional
- All components can properly import and use `useAuth` hook
- Menu access control works correctly with user permissions
- Development work can proceed normally

### Current Known Issues

#### Sidebar Navigation Critical Compilation Errors (HIGH PRIORITY)
**File**: `src/layouts/Sidebar.tsx`

**Recent Changes**: The sidebar component was recently refactored with incomplete implementation causing multiple compilation errors.

**Issues**:
- **CRITICAL**: Incomplete code block with syntax errors (lines 46-52)
- **Duplicate Function Definitions**: Multiple function declarations causing conflicts
- **Type Safety Loss**: Replaced proper TypeScript interfaces with `any` types
- **Property Name Mismatches**: Changed menu structure properties without updating all references
- **Undefined Variables**: References to non-existent `setLocale` function

**Symptoms**:
- TypeScript compilation errors due to malformed code blocks
- Build failures preventing application startup
- Navigation menu will not render correctly
- Type checking disabled due to `any` type usage

**Specific Syntax Errors**:
```typescript
// Lines 46-52: Malformed code block
constath: "/hr/documents/",
        route: "Documents"
      }
    ]
  },
]
```

**Immediate Fixes Required**:
1. **Fix Malformed Code Block**: Complete or remove the broken code on lines 46-52
2. **Remove Duplicate Functions**: Eliminate duplicate `useEffect`, `toggleSubmenu`, and `renderMenuItem` definitions
3. **Restore Type Safety**: Replace `any` types with proper `ModuleAccess` and `Route` interfaces
4. **Fix Property Names**: Ensure consistency between menu data and component usage:
   - `module_descr` vs `module`
   - `nom_route` vs `route`
5. **Remove Undefined References**: Fix or remove `setLocale` function calls
6. **Complete Refactoring**: Finish the incomplete menu structure changes

**Priority**: **HIGH** - This prevents the navigation system from working and blocks application compilation.

#### UserFormPage Critical Compilation Errors
**File**: `src/pages/admin/administration/users/UserFormPage.tsx`

**Issues**:
- **CRITICAL**: Multiple TypeScript compilation errors preventing build
- Syntax error: Missing comma in mutation definition (line 85)
- Undefined variables due to incomplete refactoring
- Unused imports causing ESLint warnings
- Component completely non-functional

**Symptoms**:
- TypeScript compilation errors: "',' expected" and "Declaration or statement expected"
- Build failures preventing application startup
- User management functionality completely broken
- Cannot access user creation or editing forms

**Immediate Fixes Required**:
1. **Fix Syntax Error**:
   ```typescript
   // Line 85: Add missing comma after onError function
   onError: () => {
     dispatch(setToastAction({
       severity: 'error',
       summary: 'Erreur',
       detail: 'Erreur lors de la modification de l\'utilisateur',
       life: 3000,
     }));
   }, // <- Add this comma
   ```

2. **Fix Undefined Variables**: The component references several undefined variables that need to be properly declared or imported

3. **Complete Refactoring**: The file appears to be in the middle of a refactoring process and needs completion

4. **Remove Unused Imports**: Clean up all unused import statements

**Priority**: **CRITICAL** - This prevents the entire application from building and running.

#### Documents Page Compilation Errors
**File**: `src/pages/admin/hr/documents/DocumentsPage.tsx`

**Issues**:
- Missing PrimeReact component imports (`IconField`, `InputIcon`)
- Incorrect DOM element access in download handler
- Variable naming inconsistencies (`searchItem` vs `searchTerm`)
- Unused imports causing ESLint warnings

**Symptoms**:
- TypeScript compilation errors: "Cannot find name 'IconField'" and "Cannot find name 'InputIcon'"
- Runtime errors when attempting to download documents
- ESLint warnings for unused imports
- Search functionality may not work correctly

**Immediate Fixes Required**:
1. **Add Missing Imports**:
   ```typescript
   import { IconField } from 'primereact/iconfield';
   import { InputIcon } from 'primereact/inputicon';
   ```

2. **Fix Download Handler**:
   ```typescript
   const handleDownload = (document: Document) => {
     // Change from document.createElement to window.document.createElement
     const link = window.document.createElement('a');
     link.href = document.file;
     link.download = document.titre;
     link.target = '_blank';
     window.document.body.appendChild(link);
     link.click();
     window.document.body.removeChild(link);
   };
   ```

3. **Fix Variable Names**: Change `searchItem` to `searchTerm` in the search input

4. **Remove Unused Imports**: Remove `getStatusSeverity` import if not used

#### Administration Routes Compilation Errors
**File**: `src/routes/admin/administration/administration_routes.tsx`

**Issues**:
- Multiple import paths pointing to non-existent directories (`/pages/administration/`)
- Actual pages are located in `/pages/hr/` directories
- Route structure has formatting and nesting issues
- Unused React import causing ESLint warnings

**Symptoms**:
- TypeScript compilation errors: "Cannot find module" for all page imports
- Admin routes completely non-functional
- Build failures due to missing modules
- Navigation to admin sections will fail

**Immediate Fixes Required**:
1. **Fix Import Paths**:
   ```typescript
   // Change from:
   import ServicesPage from '@/pages/administration/config/ServicesPage';
   // To:
   import ServicesPage from '@/pages/hr/config/ServicesPage';
   
   // Apply same fix to all other imports
   ```

2. **Fix Route Structure**: Properly nest configuration routes under a `config` parent route

3. **Remove Unused Import**: Remove unused React import

**Required Actions**:
1. Correct all import paths to point to existing `/pages/hr/` directories
2. Fix route structure indentation and nesting
3. Remove unused React import
4. Test all admin navigation paths
5. Verify route handles and labels are correct
6. Ensure layout component is properly referenced

### General Troubleshooting

#### Build Errors
- Ensure all TypeScript errors are resolved before building
- Check that all imports are correctly referenced
- Verify environment variables are properly configured

#### Runtime Issues
- Check browser console for JavaScript errors
- Verify API endpoints are accessible
- Ensure proper authentication tokens are present

## Support

For technical support or questions about the frontend application, please refer to the project documentation or contact the development team.