import React, { ReactNode } from 'react';
import { useRBAC } from '@/hooks/useRBAC';
import { Tooltip } from 'primereact/tooltip';

interface PermissionGuardProps {
  children: ReactNode;
  
  // Permission-based guard
  permission?: {
    resource: string;
    action: string;
  };
  
  // Multiple permissions
  permissions?: Array<{ resource: string; action: string }>;
  requireAll?: boolean; // true = all, false = any (default: false)
  
  // Group-based guard
  group?: string;
  groups?: string[];
  requireAllGroups?: boolean;
  
  // Role-based guard
  requireSuperAdmin?: boolean;
  requireStaff?: boolean;
  
  // Custom check
  customCheck?: () => boolean;
  
  // Behavior when unauthorized
  fallback?: ReactNode;
  hideWhenUnauthorized?: boolean; // Default: true
  disableWhenUnauthorized?: boolean; // For buttons/inputs
  
  // Tooltip for disabled elements
  unauthorizedTooltip?: string;
}

/**
 * PermissionGuard Component
 * Conditionally renders or disables components based on permissions
 * 
 * Usage Examples:
 * 
 * 1. Hide button if no permission:
 *    <PermissionGuard permission={{ resource: 'employee', action: 'create' }}>
 *      <Button label="Create" />
 *    </PermissionGuard>
 * 
 * 2. Disable button if no permission:
 *    <PermissionGuard 
 *      permission={{ resource: 'employee', action: 'delete' }}
 *      disableWhenUnauthorized={true}
 *      hideWhenUnauthorized={false}
 *      unauthorizedTooltip="You don't have permission to delete"
 *    >
 *      <Button label="Delete" />
 *    </PermissionGuard>
 * 
 * 3. Show fallback content:
 *    <PermissionGuard 
 *      permission={{ resource: 'salary', action: 'read' }}
 *      fallback={<span>***</span>}
 *    >
 *      <span>{salary}</span>
 *    </PermissionGuard>
 * 
 * 4. Multiple permissions (any):
 *    <PermissionGuard permissions={[
 *      { resource: 'employee', action: 'update' },
 *      { resource: 'employee', action: 'delete' }
 *    ]}>
 *      <Button label="Actions" />
 *    </PermissionGuard>
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  permissions,
  requireAll = false,
  group,
  groups,
  requireAllGroups = false,
  requireSuperAdmin = false,
  requireStaff = false,
  customCheck,
  fallback = null,
  hideWhenUnauthorized = true,
  disableWhenUnauthorized = false,
  unauthorizedTooltip = "Vous n'avez pas la permission nécessaire",
}) => {
  const {
    isSuperAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasGroup,
    hasAnyGroup,
    hasAllGroups,
  } = useRBAC();

  // SuperAdmin bypasses all checks
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  let hasAccess = true;

  // Check SuperAdmin requirement
  if (requireSuperAdmin) {
    hasAccess = false;
  }

  // Check Staff requirement (removed - not available in useRBAC)
  if (hasAccess && requireStaff) {
    hasAccess = false; // Staff check not available
  }

  // Check single permission
  if (hasAccess && permission) {
    const { resource, action } = permission;
    hasAccess = hasPermission(resource, action);
  }

  // Check multiple permissions
  if (hasAccess && permissions && permissions.length > 0) {
    hasAccess = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  // Check single group
  if (hasAccess && group) {
    hasAccess = hasGroup(group);
  }

  // Check multiple groups
  if (hasAccess && groups && groups.length > 0) {
    hasAccess = requireAllGroups
      ? hasAllGroups(groups)
      : hasAnyGroup(groups);
  }

  // Custom check
  if (hasAccess && customCheck) {
    hasAccess = customCheck();
  }

  // If user has access, render children normally
  if (hasAccess) {
    return <>{children}</>;
  }

  // User doesn't have access
  
  // Hide completely
  if (hideWhenUnauthorized && !disableWhenUnauthorized) {
    return <>{fallback}</>;
  }

  // Disable the element
  if (disableWhenUnauthorized) {
    const tooltipId = `unauthorized-tooltip-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <>
        <Tooltip target={`.${tooltipId}`} content={unauthorizedTooltip} />
        <div className={tooltipId} style={{ display: 'inline-block' }}>
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
              return React.cloneElement(child as React.ReactElement<any>, {
                disabled: true,
                className: `${(child.props as any).className || ''} ${tooltipId}`.trim(),
              });
            }
            return child;
          })}
        </div>
      </>
    );
  }

  // Show fallback
  return <>{fallback}</>;
};

/**
 * Can Component - Shorthand for permission checking
 * 
 * Usage:
 * <Can resource="employee" action="create">
 *   <Button label="Create Employee" />
 * </Can>
 */
interface CanProps {
  resource: string;
  action: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export const Can: React.FC<CanProps> = ({ resource, action, children, fallback = null }) => {
  return (
    <PermissionGuard permission={{ resource, action }} fallback={fallback}>
      {children}
    </PermissionGuard>
  );
};

/**
 * Cannot Component - Inverse of Can
 * Renders children only if user DOESN'T have permission
 */
export const Cannot: React.FC<CanProps> = ({ resource, action, children, fallback = null }) => {
  const { hasPermission } = useRBAC();
  const cannotAccess = !hasPermission(resource, action);
  
  return cannotAccess ? <>{children}</> : <>{fallback}</>;
};

export default PermissionGuard;
