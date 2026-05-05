import axiosInstance from '@/helpers/axiosInstance';
import { Permission, Group } from '@/types/user_app';

/**
 * RBAC Service - Centralized Role-Based Access Control
 * Handles permission and group management for the current user
 */
export class RBACService {
  private static readonly CACHE_KEYS = {
    USER_PERMISSIONS: 'user_permissions',
    USER_GROUPS: 'user_groups',
    CACHE_TIMESTAMP: 'rbac_cache_timestamp',
  };

  private static readonly CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

  /**
   * Fetch user's effective permissions from backend
   */
  static async fetchUserPermissions(userId: number): Promise<{ permissions: Permission[]; groups: Group[] }> {
    try {
      const response = await axiosInstance.get(`/api/group-permissions/users/${userId}/permissions`);
      
      const data = {
        permissions: response.data.permissions || [],
        groups: response.data.groups || [],
      };

      // Cache the permissions
      this.cachePermissions(data);

      return data;
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      throw new Error('Unable to load user permissions');
    }
  }

  /**
   * Cache permissions in localStorage with timestamp
   */
  private static cachePermissions(data: { permissions: Permission[]; groups: Group[] }): void {
    try {
      localStorage.setItem(this.CACHE_KEYS.USER_PERMISSIONS, JSON.stringify(data.permissions));
      localStorage.setItem(this.CACHE_KEYS.USER_GROUPS, JSON.stringify(data.groups));
      localStorage.setItem(this.CACHE_KEYS.CACHE_TIMESTAMP, Date.now().toString());
    } catch (error) {
      console.warn('Failed to cache permissions:', error);
    }
  }

  /**
   * Get cached permissions if valid
   */
  static getCachedPermissions(): { permissions: Permission[]; groups: Group[] } | null {
    try {
      const timestamp = localStorage.getItem(this.CACHE_KEYS.CACHE_TIMESTAMP);
      
      if (!timestamp || Date.now() - parseInt(timestamp) > this.CACHE_DURATION) {
        return null;
      }

      const permissions = localStorage.getItem(this.CACHE_KEYS.USER_PERMISSIONS);
      const groups = localStorage.getItem(this.CACHE_KEYS.USER_GROUPS);

      if (!permissions || !groups) {
        return null;
      }

      return {
        permissions: JSON.parse(permissions),
        groups: JSON.parse(groups),
      };
    } catch (error) {
      console.warn('Failed to read cached permissions:', error);
      return null;
    }
  }

  /**
   * Clear cached permissions
   */
  static clearCache(): void {
    localStorage.removeItem(this.CACHE_KEYS.USER_PERMISSIONS);
    localStorage.removeItem(this.CACHE_KEYS.USER_GROUPS);
    localStorage.removeItem(this.CACHE_KEYS.CACHE_TIMESTAMP);
  }

  /**
   * Check if user has a specific permission
   */
  static hasPermission(permissions: Permission[], resource: string, action: string): boolean {
    return permissions.some(
      (p) => p.resource.toLowerCase() === resource.toLowerCase() && 
             p.action.toLowerCase() === action.toLowerCase()
    );
  }

  /**
   * Check if user has any of the specified permissions
   */
  static hasAnyPermission(permissions: Permission[], checks: Array<{ resource: string; action: string }>): boolean {
    return checks.some(({ resource, action }) => this.hasPermission(permissions, resource, action));
  }

  /**
   * Check if user has all specified permissions
   */
  static hasAllPermissions(permissions: Permission[], checks: Array<{ resource: string; action: string }>): boolean {
    return checks.every(({ resource, action }) => this.hasPermission(permissions, resource, action));
  }

  /**
   * Check if user belongs to a specific group
   */
  static hasGroup(groups: Group[], groupCode: string): boolean {
    return groups.some((g) => g.code.toLowerCase() === groupCode.toLowerCase());
  }

  /**
   * Check if user belongs to any of the specified groups
   */
  static hasAnyGroup(groups: Group[], groupCodes: string[]): boolean {
    return groupCodes.some((code) => this.hasGroup(groups, code));
  }

  /**
   * Check if user belongs to all specified groups
   */
  static hasAllGroups(groups: Group[], groupCodes: string[]): boolean {
    return groupCodes.every((code) => this.hasGroup(groups, code));
  }

  /**
   * Get all permissions for a specific resource
   */
  static getResourcePermissions(permissions: Permission[], resource: string): Permission[] {
    return permissions.filter((p) => p.resource.toLowerCase() === resource.toLowerCase());
  }

  /**
   * Get all available actions for a resource
   */
  static getResourceActions(permissions: Permission[], resource: string): string[] {
    return this.getResourcePermissions(permissions, resource).map((p) => p.action);
  }

  /**
   * Check if user can perform any action on a resource
   */
  static canAccessResource(permissions: Permission[], resource: string): boolean {
    return permissions.some((p) => p.resource.toLowerCase() === resource.toLowerCase());
  }
}
