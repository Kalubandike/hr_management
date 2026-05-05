/**
 * Route Permissions Configuration
 * 
 * Defines required permissions for each route in the application.
 * This centralized configuration makes it easy to manage and update permissions.
 */

export interface RoutePermissionConfig {
  path: string;
  permission?: {
    resource: string;
    action: string;
  };
  permissions?: Array<{ resource: string; action: string }>;
  requireAll?: boolean;
  groups?: string[];
  requireSuperAdmin?: boolean;
  requireStaff?: boolean;
}

/**
 * HR Module Permissions
 */
export const hrRoutePermissions: RoutePermissionConfig[] = [
  // Dashboard
  {
    path: '/hr/dashboard',
    permission: { resource: 'employee', action: 'read' },
  },

  // Organigramme
  {
    path: '/hr/organigramme',
    permission: { resource: 'employee', action: 'read' },
  },

  // Employees
  {
    path: '/hr/employees',
    permission: { resource: 'employee', action: 'read' },
  },
  {
    path: '/hr/employees/create',
    permission: { resource: 'employee', action: 'create' },
  },
  {
    path: '/hr/employees/create-complete',
    permission: { resource: 'employee', action: 'create' },
  },
  {
    path: '/hr/employees/:id',
    permission: { resource: 'employee', action: 'read' },
  },
  {
    path: '/hr/employees/:id/edit',
    permission: { resource: 'employee', action: 'update' },
  },

  // Contracts
  {
    path: '/hr/contracts',
    permission: { resource: 'contract', action: 'read' },
  },
  {
    path: '/hr/contracts/create',
    permission: { resource: 'contract', action: 'create' },
  },
  {
    path: '/hr/contracts/:id',
    permission: { resource: 'contract', action: 'read' },
  },
  {
    path: '/hr/contracts/:id/edit',
    permission: { resource: 'contract', action: 'update' },
  },

  // Documents
  {
    path: '/hr/documents',
    permission: { resource: 'document', action: 'read' },
  },
  {
    path: '/hr/documents/upload',
    permission: { resource: 'document', action: 'create' },
  },
  {
    path: '/hr/documents/:id',
    permission: { resource: 'document', action: 'read' },
  },

  // Reports
  {
    path: '/hr/reports',
    permission: { resource: 'report', action: 'read' },
  },
  {
    path: '/hr/reports/builder',
    permission: { resource: 'report', action: 'create' },
  },
  {
    path: '/hr/reports/salary',
    permissions: [
      { resource: 'report', action: 'read' },
      { resource: 'salary', action: 'read' },
    ],
    requireAll: true,
  },
];

/**
 * Paie Module Permissions
 */
export const paieRoutePermissions: RoutePermissionConfig[] = [
  // Dashboard
  {
    path: '/paie/dashboard',
    permission: { resource: 'payroll', action: 'read' },
  },

  // Périodes
  {
    path: '/paie/periodes',
    permission: { resource: 'period', action: 'read' },
  },
  {
    path: '/paie/periodes/create',
    permission: { resource: 'period', action: 'create' },
  },
  {
    path: '/paie/periodes/:id/edit',
    permission: { resource: 'period', action: 'update' },
  },

  // Retenues
  {
    path: '/paie/retenues',
    permission: { resource: 'deduction', action: 'read' },
  },
  {
    path: '/paie/retenues/create',
    permission: { resource: 'deduction', action: 'create' },
  },
  {
    path: '/paie/retenues/:id/edit',
    permission: { resource: 'deduction', action: 'update' },
  },

  // Alerts
  {
    path: '/paie/alerts',
    permission: { resource: 'alert', action: 'read' },
  },
  {
    path: '/paie/alerts/create',
    permission: { resource: 'alert', action: 'create' },
  },
  {
    path: '/paie/alerts/:id/edit',
    permission: { resource: 'alert', action: 'update' },
  },

  // Bulletins
  {
    path: '/paie/bulletins',
    permission: { resource: 'payslip', action: 'read' },
  },
  {
    path: '/paie/bulletins/generate',
    permission: { resource: 'payslip', action: 'create' },
  },
];

/**
 * Administration Module Permissions
 */
export const administrationRoutePermissions: RoutePermissionConfig[] = [
  // Users
  {
    path: '/administration/users',
    permission: { resource: 'user', action: 'read' },
  },
  {
    path: '/administration/users/create',
    permission: { resource: 'user', action: 'create' },
  },
  {
    path: '/administration/users/:id/edit',
    permission: { resource: 'user', action: 'update' },
  },

  // Groups
  {
    path: '/administration/groups',
    permission: { resource: 'group', action: 'read' },
  },
  {
    path: '/administration/groups/create',
    permission: { resource: 'group', action: 'create' },
  },
  {
    path: '/administration/groups/:id/edit',
    permission: { resource: 'group', action: 'update' },
  },

  // Permissions
  {
    path: '/administration/permissions',
    permission: { resource: 'permission', action: 'read' },
  },

  // Services
  {
    path: '/administration/services',
    permission: { resource: 'service', action: 'read' },
  },
  {
    path: '/administration/services/create',
    permission: { resource: 'service', action: 'create' },
  },
  {
    path: '/administration/services/:id/edit',
    permission: { resource: 'service', action: 'update' },
  },

  // System Settings (SuperAdmin only)
  {
    path: '/administration/settings',
    requireSuperAdmin: true,
  },
  {
    path: '/administration/audit',
    groups: ['ADMIN', 'AUDITOR'],
  },
];

/**
 * All route permissions combined
 */
export const allRoutePermissions: RoutePermissionConfig[] = [
  ...hrRoutePermissions,
  ...paieRoutePermissions,
  ...administrationRoutePermissions,
];

/**
 * Get permission config for a specific route
 */
export const getRoutePermission = (path: string): RoutePermissionConfig | undefined => {
  // Try exact match first
  let config = allRoutePermissions.find(r => r.path === path);
  
  if (config) return config;

  // Try pattern matching for dynamic routes
  const normalizedPath = path.replace(/\/\d+/g, '/:id');
  config = allRoutePermissions.find(r => r.path === normalizedPath);
  
  return config;
};

/**
 * Check if a route requires authentication
 */
export const isProtectedRoute = (path: string): boolean => {
  return !!getRoutePermission(path);
};

/**
 * Common permission groups for quick reference
 */
export const PERMISSION_GROUPS = {
  // HR Permissions
  HR_FULL: [
    { resource: 'employee', action: 'create' },
    { resource: 'employee', action: 'read' },
    { resource: 'employee', action: 'update' },
    { resource: 'employee', action: 'delete' },
  ],
  HR_READ_ONLY: [
    { resource: 'employee', action: 'read' },
    { resource: 'contract', action: 'read' },
    { resource: 'document', action: 'read' },
  ],

  // Payroll Permissions
  PAYROLL_FULL: [
    { resource: 'payroll', action: 'create' },
    { resource: 'payroll', action: 'read' },
    { resource: 'payroll', action: 'update' },
    { resource: 'payroll', action: 'delete' },
  ],
  PAYROLL_READ_ONLY: [
    { resource: 'payroll', action: 'read' },
    { resource: 'payslip', action: 'read' },
  ],

  // Admin Permissions
  ADMIN_FULL: [
    { resource: 'user', action: 'create' },
    { resource: 'user', action: 'read' },
    { resource: 'user', action: 'update' },
    { resource: 'user', action: 'delete' },
    { resource: 'group', action: 'create' },
    { resource: 'group', action: 'read' },
    { resource: 'group', action: 'update' },
    { resource: 'group', action: 'delete' },
  ],
};

/**
 * Role-based permission presets
 */
export const ROLE_PERMISSIONS = {
  HR_MANAGER: {
    groups: ['HR_MANAGER'],
    permissions: PERMISSION_GROUPS.HR_FULL,
  },
  HR_AGENT: {
    groups: ['HR_AGENT'],
    permissions: PERMISSION_GROUPS.HR_READ_ONLY,
  },
  PAYROLL_MANAGER: {
    groups: ['PAYROLL_MANAGER'],
    permissions: PERMISSION_GROUPS.PAYROLL_FULL,
  },
  PAYROLL_AGENT: {
    groups: ['PAYROLL_AGENT'],
    permissions: PERMISSION_GROUPS.PAYROLL_READ_ONLY,
  },
  ADMIN: {
    groups: ['ADMIN'],
    permissions: PERMISSION_GROUPS.ADMIN_FULL,
  },
};

export default {
  hrRoutePermissions,
  paieRoutePermissions,
  administrationRoutePermissions,
  allRoutePermissions,
  getRoutePermission,
  isProtectedRoute,
  PERMISSION_GROUPS,
  ROLE_PERMISSIONS,
};
