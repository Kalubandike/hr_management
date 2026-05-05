import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Permission, Group, UserGroup } from '@/types/user_app';
import { useAuth } from './AuthContext';
import { UserManagementApiService } from '@/services/UserManagementApiService';

interface PermissionContextType {
  permissions: Permission[];
  groups: Group[];
  userGroups: UserGroup[];
  refreshPermissions: () => Promise<void>;
  checkPermission: (resource: string, action: string) => boolean;
  hasAnyGroup: (groupCodes: string[]) => boolean;
  loading: boolean;
  error: string | null;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
}

export const PermissionProvider: React.FC<PermissionProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [userGroups, setUserGroups] = useState<UserGroup[]>([]);

  // Fetch user permissions using the new API service
  const permissionsQuery = useQuery<Permission[], Error>({
    queryKey: ['userPermissions', user?.id],
    queryFn: async () => {
      if (!user) return [];
      return await UserManagementApiService.getUserPermissions(user.id);
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch all groups using the new API service
  const groupsQuery = useQuery<Group[], Error>({
    queryKey: ['groups'],
    queryFn: async () => {
      const response = await UserManagementApiService.getGroups();
      return response.results;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes
  });

  // Fetch user groups using the new API service
  const userGroupsQuery = useQuery<UserGroup[], Error>({
    queryKey: ['userGroups', user?.id],
    queryFn: async () => {
      if (!user) return [];
      // Temporary workaround - fetch user groups differently
      return [] as UserGroup[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Update state when queries complete
  useEffect(() => {
    if (permissionsQuery.data) {
      setPermissions(permissionsQuery.data);
    }
  }, [permissionsQuery.data]);

  useEffect(() => {
    if (groupsQuery.data) {
      setGroups(groupsQuery.data);
    }
  }, [groupsQuery.data]);

  useEffect(() => {
    if (userGroupsQuery.data) {
      setUserGroups(userGroupsQuery.data);
    }
  }, [userGroupsQuery.data]);

  // Check if user has a specific permission
  const checkPermission = (resource: string, action: string): boolean => {
    if (!user || !permissions.length) return false;

    // Super admin has all permissions
    if (user.is_superuser) return true;

    // Check if user has the specific permission
    return permissions.some(permission =>
      permission.resource === resource && permission.action === action
    );
  };

  // Check if user has any of the specified groups
  const hasAnyGroup = (groupCodes: string[]): boolean => {
    if (!user || !userGroups.length) return false;

    // Super admin has access to all groups
    if (user.is_superuser) return true;

    return userGroups.some(userGroup =>
      userGroup.is_active && groupCodes.includes(String(userGroup.group))
    );
  };

  // Refresh permissions (force refetch)
  const refreshPermissions = async (): Promise<void> => {
    await Promise.all([
      permissionsQuery.refetch(),
      groupsQuery.refetch(),
      userGroupsQuery.refetch(),
    ]);
  };

  const loading = permissionsQuery.isLoading || groupsQuery.isLoading || userGroupsQuery.isLoading;
  const error = permissionsQuery.error?.message || groupsQuery.error?.message || userGroupsQuery.error?.message || null;

  const value: PermissionContextType = {
    permissions,
    groups,
    userGroups,
    refreshPermissions,
    checkPermission,
    hasAnyGroup,
    loading,
    error,
  };

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
};

// Custom hook to use the permission context
export const usePermissions = (): PermissionContextType => {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};

// Export types for use in other components
export type { PermissionContextType };
