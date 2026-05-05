/**
 * RBAC Usage Examples
 * 
 * This file contains examples of how to use the RBAC system
 * throughout the application.
 */

import React from 'react';
import { Button } from 'primereact/button';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PermissionGuard, Can, Cannot } from '@/components/PermissionGuard';
import { useRBAC, usePermission } from '@/hooks/useRBAC';

// ============================================================================
// EXAMPLE 1: Protected Routes
// ============================================================================

/**
 * Protect a route with a single permission
 */
export const EmployeeListRoute = () => (
  <ProtectedRoute requiredPermission={{ resource: 'employee', action: 'read' }}>
    <div>Employee List Page</div>
  </ProtectedRoute>
);

/**
 * Protect a route requiring multiple permissions (any)
 */
export const EmployeeManagementRoute = () => (
  <ProtectedRoute
    requiredPermissions={[
      { resource: 'employee', action: 'create' },
      { resource: 'employee', action: 'update' },
      { resource: 'employee', action: 'delete' },
    ]}
  >
    <div>Employee Management Page</div>
  </ProtectedRoute>
);

/**
 * Protect a route requiring all permissions
 */
export const SalaryManagementRoute = () => (
  <ProtectedRoute
    requiredPermissions={[
      { resource: 'salary', action: 'read' },
      { resource: 'salary', action: 'update' },
    ]}
    requireAllPermissions={true}
  >
    <div>Salary Management Page</div>
  </ProtectedRoute>
);

/**
 * Protect a route with group requirement
 */
export const HRDashboardRoute = () => (
  <ProtectedRoute requiredGroups={['HR_MANAGER', 'HR_ADMIN']}>
    <div>HR Dashboard</div>
  </ProtectedRoute>
);

/**
 * SuperAdmin only route
 */
export const SystemSettingsRoute = () => (
  <ProtectedRoute requireSuperAdmin={true}>
    <div>System Settings</div>
  </ProtectedRoute>
);

// ============================================================================
// EXAMPLE 2: Component-Level Permission Guards
// ============================================================================

/**
 * Hide button if user doesn't have permission
 */
export const CreateEmployeeButton = () => (
  <PermissionGuard permission={{ resource: 'employee', action: 'create' }}>
    <Button label="Créer Employé" icon="pi pi-plus" />
  </PermissionGuard>
);

/**
 * Disable button if user doesn't have permission
 */
export const DeleteEmployeeButton = () => (
  <PermissionGuard
    permission={{ resource: 'employee', action: 'delete' }}
    disableWhenUnauthorized={true}
    hideWhenUnauthorized={false}
    unauthorizedTooltip="Vous n'avez pas la permission de supprimer"
  >
    <Button label="Supprimer" icon="pi pi-trash" severity="danger" />
  </PermissionGuard>
);

/**
 * Show fallback content when unauthorized
 */
export const SalaryDisplay = ({ salary }: { salary: number }) => (
  <PermissionGuard
    permission={{ resource: 'salary', action: 'read' }}
    fallback={<span className="text-muted">***</span>}
  >
    <span>{salary.toLocaleString()} FCFA</span>
  </PermissionGuard>
);

/**
 * Using Can component (shorthand)
 */
export const EditEmployeeButton = () => (
  <Can resource="employee" action="update">
    <Button label="Modifier" icon="pi pi-pencil" />
  </Can>
);

/**
 * Using Cannot component (inverse)
 */
export const ReadOnlyMessage = () => (
  <Cannot resource="employee" action="update">
    <div className="p-message p-message-info">
      <span>Vous êtes en mode lecture seule</span>
    </div>
  </Cannot>
);

// ============================================================================
// EXAMPLE 3: Using useRBAC Hook
// ============================================================================

export const EmployeeActionsMenu = () => {
  const { can, hasGroup, isSuperAdmin } = useRBAC();

  return (
    <div className="flex gap-2">
      {can('employee', 'create') && (
        <Button label="Créer" icon="pi pi-plus" />
      )}
      
      {can('employee', 'update') && (
        <Button label="Modifier" icon="pi pi-pencil" />
      )}
      
      {can('employee', 'delete') && (
        <Button label="Supprimer" icon="pi pi-trash" severity="danger" />
      )}
      
      {hasGroup('HR_MANAGER') && (
        <Button label="Approuver" icon="pi pi-check" severity="success" />
      )}
      
      {isSuperAdmin && (
        <Button label="Admin Actions" icon="pi pi-cog" />
      )}
    </div>
  );
};

/**
 * Check multiple permissions at once
 */
export const EmployeeCard = () => {
  const { checkPermissions } = useRBAC();

  const permissions = checkPermissions({
    canView: { resource: 'employee', action: 'read' },
    canEdit: { resource: 'employee', action: 'update' },
    canDelete: { resource: 'employee', action: 'delete' },
    canViewSalary: { resource: 'salary', action: 'read' },
  });

  return (
    <div className="card">
      {permissions.canView && <div>Employee Details</div>}
      {permissions.canViewSalary && <div>Salary: 500,000 FCFA</div>}
      
      <div className="flex gap-2 mt-3">
        {permissions.canEdit && <Button label="Edit" />}
        {permissions.canDelete && <Button label="Delete" severity="danger" />}
      </div>
    </div>
  );
};

/**
 * Using usePermission hook for simple checks
 */
export const QuickActionButton = () => {
  const canCreate = usePermission('employee', 'create');

  if (!canCreate) {
    return null;
  }

  return <Button label="Quick Create" icon="pi pi-plus" />;
};

// ============================================================================
// EXAMPLE 4: Conditional Rendering Patterns
// ============================================================================

/**
 * Show different content based on permissions
 */
export const DashboardView = () => {
  const { hasPermission, hasGroup, isSuperAdmin } = useRBAC();

  if (isSuperAdmin) {
    return <div>SuperAdmin Dashboard - Full Access</div>;
  }

  if (hasGroup('HR_MANAGER')) {
    return <div>HR Manager Dashboard</div>;
  }

  if (hasPermission('employee', 'read')) {
    return <div>Employee View Dashboard</div>;
  }

  return <div>Limited Access Dashboard</div>;
};

/**
 * Conditional menu items
 */
export const NavigationMenu = () => {
  const { canAccessResource, hasGroup } = useRBAC();

  const menuItems = [
    {
      label: 'Employés',
      icon: 'pi pi-users',
      visible: canAccessResource('employee'),
      items: [
        { label: 'Liste', visible: true },
        { label: 'Créer', visible: usePermission('employee', 'create') },
      ],
    },
    {
      label: 'Paie',
      icon: 'pi pi-money-bill',
      visible: canAccessResource('salary') || canAccessResource('payroll'),
    },
    {
      label: 'Administration',
      icon: 'pi pi-cog',
      visible: hasGroup('ADMIN') || hasGroup('HR_ADMIN'),
    },
  ];

  return (
    <ul>
      {menuItems.filter(item => item.visible).map(item => (
        <li key={item.label}>{item.label}</li>
      ))}
    </ul>
  );
};

// ============================================================================
// EXAMPLE 5: Table Actions with Permissions
// ============================================================================

export const EmployeeTable = () => {
  const { can } = useRBAC();

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-2">
        <Can resource="employee" action="read">
          <Button icon="pi pi-eye" rounded text />
        </Can>
        
        <Can resource="employee" action="update">
          <Button icon="pi pi-pencil" rounded text />
        </Can>
        
        <Can resource="employee" action="delete">
          <Button icon="pi pi-trash" rounded text severity="danger" />
        </Can>
      </div>
    );
  };

  return (
    <div>
      {/* DataTable with action column */}
      <div className="mb-3">
        {can('employee', 'create') && (
          <Button label="Nouveau" icon="pi pi-plus" />
        )}
      </div>
      
      {/* Table would go here with actionBodyTemplate */}
    </div>
  );
};

// ============================================================================
// EXAMPLE 6: Form Field Protection
// ============================================================================

export const EmployeeForm = () => {
  const { hasPermission } = useRBAC();

  return (
    <form>
      <div className="field">
        <label>Nom</label>
        <input type="text" />
      </div>
      
      <PermissionGuard permission={{ resource: 'salary', action: 'update' }}>
        <div className="field">
          <label>Salaire</label>
          <input type="number" />
        </div>
      </PermissionGuard>
      
      <PermissionGuard
        permission={{ resource: 'employee', action: 'update' }}
        disableWhenUnauthorized={true}
        hideWhenUnauthorized={false}
      >
        <Button type="submit" label="Enregistrer" />
      </PermissionGuard>
    </form>
  );
};

// ============================================================================
// EXAMPLE 7: Advanced Permission Checks
// ============================================================================

export const AdvancedPermissionExample = () => {
  const {
    hasAnyPermission,
    hasAllPermissions,
    hasAnyGroup,
    getResourceActions,
  } = useRBAC();

  // Check if user has any of these permissions
  const canManageEmployees = hasAnyPermission([
    { resource: 'employee', action: 'create' },
    { resource: 'employee', action: 'update' },
    { resource: 'employee', action: 'delete' },
  ]);

  // Check if user has all required permissions
  const canFullyManageSalary = hasAllPermissions([
    { resource: 'salary', action: 'read' },
    { resource: 'salary', action: 'update' },
  ]);

  // Check if user belongs to any HR group
  const isHRStaff = hasAnyGroup(['HR_MANAGER', 'HR_ADMIN', 'HR_AGENT']);

  // Get all available actions for a resource
  const employeeActions = getResourceActions('employee');

  return (
    <div>
      {canManageEmployees && <div>Employee Management Section</div>}
      {canFullyManageSalary && <div>Full Salary Management</div>}
      {isHRStaff && <div>HR Staff Tools</div>}
      
      <div>
        Available actions: {employeeActions.join(', ')}
      </div>
    </div>
  );
};

export default {
  EmployeeListRoute,
  CreateEmployeeButton,
  EmployeeActionsMenu,
  DashboardView,
};
