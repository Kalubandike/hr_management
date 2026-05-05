import { useContext, useMemo, useCallback } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { RBACService } from '@/services/rbacService';

/**
 * Hook for Role-Based Access Control
 * Provides permission and group checking utilities
 */
export const useRBAC = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useRBAC must be used within AuthProvider');
  }

  const { permissions, groups, user, isSuperAdmin } = context;

  /**
   * Check if user has a specific permission
   * SuperAdmin bypasses all checks
   */
  const hasPermission = useCallback(
    (resource: string, action: string): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasPermission(permissions, resource, action);
    },
    [permissions, isSuperAdmin]
  );

  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = useCallback(
    (checks: Array<{ resource: string; action: string }>): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasAnyPermission(permissions, checks);
    },
    [permissions, isSuperAdmin]
  );

  /**
   * Check if user has all specified permissions
   */
  const hasAllPermissions = useCallback(
    (checks: Array<{ resource: string; action: string }>): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasAllPermissions(permissions, checks);
    },
    [permissions, isSuperAdmin]
  );

  /**
   * Check if user belongs to a specific group
   */
  const hasGroup = useCallback(
    (groupCode: string): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasGroup(groups, groupCode);
    },
    [groups, isSuperAdmin]
  );

  /**
   * Check if user belongs to any of the specified groups
   */
  const hasAnyGroup = useCallback(
    (groupCodes: string[]): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasAnyGroup(groups, groupCodes);
    },
    [groups, isSuperAdmin]
  );

  /**
   * Check if user belongs to all specified groups
   */
  const hasAllGroups = useCallback(
    (groupCodes: string[]): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.hasAllGroups(groups, groupCodes);
    },
    [groups, isSuperAdmin]
  );

  /**
   * Shorthand for checking permission (can)
   * Usage: can('employee', 'create')
   */
  const can = useCallback(
    (resource: string, action: string): boolean => {
      return hasPermission(resource, action);
    },
    [hasPermission]
  );

  /**
   * Shorthand for checking if user cannot perform action
   */
  const cannot = useCallback(
    (resource: string, action: string): boolean => {
      return !hasPermission(resource, action);
    },
    [hasPermission]
  );

  /**
   * Check if user can access a resource (any action)
   */
  const canAccessResource = useCallback(
    (resource: string): boolean => {
      if (isSuperAdmin) return true;
      return RBACService.canAccessResource(permissions, resource);
    },
    [permissions, isSuperAdmin]
  );

  /**
   * Get all available actions for a resource
   */
  const getResourceActions = useCallback(
    (resource: string): string[] => {
      return RBACService.getResourceActions(permissions, resource);
    },
    [permissions]
  );

  /**
   * Check multiple permissions at once
   * Returns object with permission results
   */
  const checkPermissions = useCallback(
    (checks: Record<string, { resource: string; action: string }>) => {
      const results: Record<string, boolean> = {};
      
      Object.entries(checks).forEach(([key, { resource, action }]) => {
        results[key] = hasPermission(resource, action);
      });

      return results;
    },
    [hasPermission]
  );

  /**
   * Memoized permission checks for common actions
   */
  const commonPermissions = useMemo(() => ({
    canViewEmployees: hasPermission('employee', 'read'),
    canCreateEmployees: hasPermission('employee', 'create'),
    canUpdateEmployees: hasPermission('employee', 'update'),
    canDeleteEmployees: hasPermission('employee', 'delete'),
    
    canViewUsers: hasPermission('user', 'read'),
    canCreateUsers: hasPermission('user', 'create'),
    canUpdateUsers: hasPermission('user', 'update'),
    canDeleteUsers: hasPermission('user', 'delete'),
    
    canViewGroups: hasPermission('group', 'read'),
    canManageGroups: hasPermission('group', 'create') || hasPermission('group', 'update'),
    
    canViewPermissions: hasPermission('permission', 'read'),
    canManagePermissions: hasPermission('permission', 'create') || hasPermission('permission', 'update'),
  }), [hasPermission]);

  return {
    // User info
    user,
    permissions,
    groups,
    isSuperAdmin,
    isAuthenticated: !!user,
    
    // Permission checks
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    can,
    cannot,
    canAccessResource,
    getResourceActions,
    checkPermissions,
    
    // Group checks
    hasGroup,
    hasAnyGroup,
    hasAllGroups,
    
    // Common permissions
    ...commonPermissions,
  };
};

/**
 * Hook for checking a single permission
 * Useful for conditional rendering
 */
export const usePermission = (resource: string, action: string): boolean => {
  const { hasPermission } = useRBAC();
  return hasPermission(resource, action);
};

/**
 * Hook for checking group membership
 */
export const useGroup = (groupCode: string): boolean => {
  const { hasGroup } = useRBAC();
  return hasGroup(groupCode);
};
