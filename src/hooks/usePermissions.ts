import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { userGroupService, groupPermissionService } from '@/services/userAppService';
import { Group, Permission } from '@/types/user_app';

export interface UserPermissions {
  groups: Group[];
  permissions: Permission[];
  effectivePermissions: Permission[];
}

/**
 * Hook for managing user permissions and RBAC
 */
export const usePermissions = () => {
  const { user } = useAuth();

  // Get user groups
  const userGroupsQuery = useQuery({
    queryKey: ['user-permissions', user?.id],
    queryFn: () => user ? userGroupService.getByUser(user.id) : Promise.resolve({ results: [] }),
    enabled: !!user,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Get effective permissions for the user
  const effectivePermissionsQuery = useQuery({
    queryKey: ['effective-permissions', user?.id],
    queryFn: () => user ? userGroupService.getUserEffectivePermissions(user.id) : Promise.resolve([]),
    enabled: !!user,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const userGroups = userGroupsQuery.data?.results?.map(ug => ug.group_details).filter(Boolean) || [];
  const effectivePermissions = effectivePermissionsQuery.data || [];

  /**
   * Check if user has a specific permission
   */
  const hasPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    
    // Super users have all permissions
    if (user.is_superuser) return true;
    
    // Check effective permissions
    return effectivePermissions.some(permission => 
      permission.resource === resource && permission.action === action
    );
  };

  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = (permissions: Array<{ resource: string; action: string }>): boolean => {
    return permissions.some(({ resource, action }) => hasPermission(resource, action));
  };

  /**
   * Check if user has all of the specified permissions
   */
  const hasAllPermissions = (permissions: Array<{ resource: string; action: string }>): boolean => {
    return permissions.every(({ resource, action }) => hasPermission(resource, action));
  };

  /**
   * Check if user belongs to a specific group/role
   */
  const hasRole = (roleCode: string): boolean => {
    if (!user) return false;
    
    // Super users have all roles
    if (user.is_superuser) return true;
    
    return userGroups.some(group => group.code === roleCode);
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roleCodes: string[]): boolean => {
    return roleCodes.some(roleCode => hasRole(roleCode));
  };

  /**
   * Check if user has all of the specified roles
   */
  const hasAllRoles = (roleCodes: string[]): boolean => {
    return roleCodes.every(roleCode => hasRole(roleCode));
  };

  /**
   * Get user's role names
   */
  const getUserRoles = (): string[] => {
    return userGroups.map(group => group.code);
  };

  /**
   * Get user's permission list
   */
  const getUserPermissions = (): Permission[] => {
    return effectivePermissions;
  };

  /**
   * Check if user is admin (superuser or staff)
   */
  const isAdmin = (): boolean => {
    return user?.is_superuser || user?.is_staff || false;
  };

  /**
   * Check if user can perform CRUD operations on a resource
   */
  const canCreate = (resource: string): boolean => hasPermission(resource, 'CREATE');
  const canRead = (resource: string): boolean => hasPermission(resource, 'READ');
  const canUpdate = (resource: string): boolean => hasPermission(resource, 'UPDATE');
  const canDelete = (resource: string): boolean => hasPermission(resource, 'DELETE');

  /**
   * Get permissions for a specific resource
   */
  const getResourcePermissions = (resource: string) => {
    return {
      canCreate: canCreate(resource),
      canRead: canRead(resource),
      canUpdate: canUpdate(resource),
      canDelete: canDelete(resource),
    };
  };

  return {
    // Data
    user,
    userGroups,
    effectivePermissions,
    
    // Loading states
    isLoading: userGroupsQuery.isLoading || effectivePermissionsQuery.isLoading,
    isError: userGroupsQuery.isError || effectivePermissionsQuery.isError,
    
    // Permission checks
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    
    // Role checks
    hasRole,
    hasAnyRole,
    hasAllRoles,
    
    // Utility functions
    getUserRoles,
    getUserPermissions,
    isAdmin,
    
    // CRUD permissions
    canCreate,
    canRead,
    canUpdate,
    canDelete,
    getResourcePermissions,
    
    // Refetch functions
    refetch: () => {
      userGroupsQuery.refetch();
      effectivePermissionsQuery.refetch();
    },
  };
};

/**
 * Hook for common HR permissions
 */
export const useHRPermissions = () => {
  const permissions = usePermissions();

  return {
    ...permissions,
    
    // Employee permissions
    canManageEmployees: permissions.hasAnyPermission([
      { resource: 'employee', action: 'CREATE' },
      { resource: 'employee', action: 'UPDATE' },
      { resource: 'employee', action: 'DELETE' },
    ]),
    canViewEmployees: permissions.hasPermission('employee', 'READ'),
    canCreateEmployees: permissions.hasPermission('employee', 'CREATE'),
    canUpdateEmployees: permissions.hasPermission('employee', 'UPDATE'),
    canDeleteEmployees: permissions.hasPermission('employee', 'DELETE'),
    
    // Contract permissions
    canManageContracts: permissions.hasAnyPermission([
      { resource: 'contract', action: 'CREATE' },
      { resource: 'contract', action: 'UPDATE' },
      { resource: 'contract', action: 'DELETE' },
    ]),
    canViewContracts: permissions.hasPermission('contract', 'READ'),
    canCreateContracts: permissions.hasPermission('contract', 'CREATE'),
    canUpdateContracts: permissions.hasPermission('contract', 'UPDATE'),
    canDeleteContracts: permissions.hasPermission('contract', 'DELETE'),
    
    // Document permissions
    canManageDocuments: permissions.hasAnyPermission([
      { resource: 'document', action: 'CREATE' },
      { resource: 'document', action: 'UPDATE' },
      { resource: 'document', action: 'DELETE' },
    ]),
    canViewDocuments: permissions.hasPermission('document', 'READ'),
    canUploadDocuments: permissions.hasPermission('document', 'CREATE'),
    canDeleteDocuments: permissions.hasPermission('document', 'DELETE'),
    
    // User management permissions
    canManageUsers: permissions.hasAnyPermission([
      { resource: 'user', action: 'CREATE' },
      { resource: 'user', action: 'UPDATE' },
      { resource: 'user', action: 'DELETE' },
    ]),
    canViewUsers: permissions.hasPermission('user', 'READ'),
    canCreateUsers: permissions.hasPermission('user', 'CREATE'),
    canUpdateUsers: permissions.hasPermission('user', 'UPDATE'),
    canDeleteUsers: permissions.hasPermission('user', 'DELETE'),
    
    // RBAC permissions
    canManageRoles: permissions.hasAnyPermission([
      { resource: 'group', action: 'CREATE' },
      { resource: 'group', action: 'UPDATE' },
      { resource: 'group', action: 'DELETE' },
    ]),
    canViewRoles: permissions.hasPermission('group', 'READ'),
    canAssignRoles: permissions.hasPermission('user_group', 'CREATE'),
    
    // Audit permissions
    canViewAuditLogs: permissions.hasPermission('audit_log', 'READ'),
    canExportAuditLogs: permissions.hasPermission('audit_log', 'EXPORT'),
    
    // Organization permissions
    canManageOrganization: permissions.hasAnyPermission([
      { resource: 'service', action: 'CREATE' },
      { resource: 'service', action: 'UPDATE' },
      { resource: 'poste', action: 'CREATE' },
      { resource: 'poste', action: 'UPDATE' },
    ]),
    canViewOrganization: permissions.hasAnyPermission([
      { resource: 'service', action: 'READ' },
      { resource: 'poste', action: 'READ' },
    ]),
    
    // Dashboard permissions
    canViewDashboard: permissions.hasAnyPermission([
      { resource: 'dashboard', action: 'READ' },
      { resource: 'employee', action: 'READ' },
      { resource: 'contract', action: 'READ' },
    ]),
    
    // Reporting permissions
    canGenerateReports: permissions.hasPermission('report', 'CREATE'),
    canExportReports: permissions.hasPermission('report', 'EXPORT'),
  };
};

export default usePermissions;