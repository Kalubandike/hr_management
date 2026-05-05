import axiosInstance from '@/helpers/axiosInstance';
import { Permission, Group, ApiResponse, UserGroup, GroupPermission, User } from '@/types/user_app';
import { CompleteEmployeeCreationData } from '@/schemas/multiStepEmployeeValidation';
import { formatDateRequest } from '@/lib/dates';

export class UserManagementApiService {
  // Create complete employee (rhBackFast: FormData with files + JSON metadata)
  static async createCompleteEmployee(data: CompleteEmployeeCreationData): Promise<{
    employee: any;
    contract: any;
    documents: any[];
    user: any;
  }> {
    try {
      // Prepare employee data with date formatting
      const employeePayload = {
        ...data.employee,
        date_naissance: formatDateRequest(data.employee.date_naissance),
        date_embauche: formatDateRequest(data.employee.date_embauche),
      };

      // Prepare contract data with type mapping and date formatting
      const contractPayload = { ...data.contract } as any;
      const typeMap: Record<string, string> = {
        PERMANENT: 'CDI',
        TEMPORARY: 'CDD',
        INTERNSHIP: 'STAGE',
        CONSULTANT: 'CONSULTANT',
      };
      if (contractPayload.type_contrat && typeMap[contractPayload.type_contrat]) {
        contractPayload.type_contrat = typeMap[contractPayload.type_contrat];
      }
      if (contractPayload.indemnite_deplacement != null) {
        contractPayload.indemnite_transport = contractPayload.indemnite_deplacement;
      }
      if (contractPayload.prime_fonction != null) {
        contractPayload.indemnite_fonction = contractPayload.prime_fonction;
      }
      contractPayload.date_debut = formatDateRequest(contractPayload.date_debut);
      contractPayload.date_fin = contractPayload.date_fin ? formatDateRequest(contractPayload.date_fin) : null;

      // Prepare documents metadata with date formatting
      const documentsMetadata = data.documents.map((d) => ({
        type_document: d.document_type,
        titre: d.titre,
        description: d.description ?? undefined,
        expiry_date: d.expiry_date ? formatDateRequest(d.expiry_date) : null,
      }));

      // Check if there are files to upload
      const hasFiles = data.documents.some(d => d.file);

      if (hasFiles) {
        // Use FormData when files are present
        const formData = new FormData();
        
        // Add JSON metadata as a single field
        formData.append('employee', JSON.stringify(employeePayload));
        formData.append('contract', JSON.stringify(contractPayload));
        formData.append('documents_metadata', JSON.stringify(documentsMetadata));
        
        // Add files
        data.documents.forEach((doc, index) => {
          if (doc.file) {
            formData.append(`files`, doc.file);
          }
        });

        const response = await axiosInstance.post('/api/employees/create-complete', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const res = response.data;
        return {
          employee: res.data?.employee_id != null ? { id: res.data.employee_id } : res.employee,
          contract: res.data?.contract_id != null ? { id: res.data.contract_id } : res.contract,
          documents: [],
          user: res.data?.user_id != null ? { id: res.data.user_id } : res.user,
        };
      } else {
        // Use JSON when no files
        const body = {
          employee: employeePayload,
          contract: contractPayload,
          documents_metadata: documentsMetadata,
        };
        const response = await axiosInstance.post('/api/employees/create-complete', body);
        const res = response.data;
        return {
          employee: res.data?.employee_id != null ? { id: res.data.employee_id } : res.employee,
          contract: res.data?.contract_id != null ? { id: res.data.contract_id } : res.contract,
          documents: [],
          user: res.data?.user_id != null ? { id: res.data.user_id } : res.user,
        };
      }
    } catch (error: any) {
      console.error('Error creating complete employee:', error);
      const msg = error.response?.data?.detail ?? error.response?.data?.message;
      throw new Error(typeof msg === 'string' ? msg : 'Erreur lors de la création de l\'employé');
    }
  }

  // Get user permissions (rhBackFast: effective permissions from group-permissions)
  static async getUserPermissions(userId: number): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get(`/api/group-permissions/users/${userId}/permissions`);
      return response.data?.permissions ?? [];
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      return [];
    }
  }

  // Get all groups (rhBackFast returns results, total)
  static async getGroups(): Promise<ApiResponse<Group>> {
    try {
      const response = await axiosInstance.get('/api/groups/');
      const d = response.data;
      return { results: d.results ?? [], count: d.total ?? 0 };
    } catch (error) {
      console.error('Error fetching groups:', error);
      return { results: [], count: 0 };
    }
  }

  // Get user groups (rhBackFast: list with user_id filter)
  static async getUserGroups(userId: number): Promise<Group[]> {
    try {
      const response = await axiosInstance.get('/api/user-groups/', { params: { user_id: userId } });
      const data = response.data;
      const list = data.results ?? data.items ?? data ?? [];
      return Array.isArray(list) ? list.map((ug: any) => ug.group_details ?? ug.group ?? ug) : [];
    } catch (error) {
      console.error('Error fetching user groups:', error);
      return [];
    }
  }

  // Get all permissions
  static async getPermissions(): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get('/api/permissions/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching permissions:', error);
      return [];
    }
  }

  // Check if user has permission
  static async hasPermission(userId: number, resource: string, action: string): Promise<boolean> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/has-permission/`, {
        params: { resource, action }
      });
      return response.data.has_permission;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  // Get effective permissions for user (rhBackFast: group-permissions/users/:id/permissions)
  static async getEffectivePermissions(userId: number): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get(`/api/group-permissions/users/${userId}/permissions`);
      return response.data?.permissions ?? [];
    } catch (error) {
      console.error('Error fetching effective permissions:', error);
      return [];
    }
  }

  // User-Group Management
  static async getUserGroupAssignments(): Promise<UserGroup[]> {
    try {
      const response = await axiosInstance.get('/api/user-groups/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching user-group assignments:', error);
      return [];
    }
  }

  static async assignUserToGroup(data: { user: number; group: number; is_active?: boolean }): Promise<UserGroup> {
    try {
      const response = await axiosInstance.post('/api/user-groups/', data);
      return response.data;
    } catch (error) {
      console.error('Error assigning user to group:', error);
      throw error;
    }
  }

  static async updateUserGroupAssignment(id: number, data: Partial<UserGroup>): Promise<UserGroup> {
    try {
      const response = await axiosInstance.patch(`/api/user-groups/${id}/`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating user-group assignment:', error);
      throw error;
    }
  }

  static async removeUserFromGroup(id: number): Promise<void> {
    try {
      await axiosInstance.delete(`/api/user-groups/${id}/`);
    } catch (error) {
      console.error('Error removing user from group:', error);
      throw error;
    }
  }

  static async bulkAssignUsersToGroups(data: {
    user_ids: number[];
    group_ids: number[];
    is_active?: boolean;
    replace_existing?: boolean;
  }): Promise<UserGroup[]> {
    try {
      const response = await axiosInstance.post('/api/user-groups/bulk-assign/', data);
      return response.data;
    } catch (error) {
      console.error('Error bulk assigning users to groups:', error);
      throw error;
    }
  }

  // Group-Permission Management
  static async getGroupPermissions(): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.get('/api/group-permissions/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching group permissions:', error);
      return [];
    }
  }

  static async getGroupPermissionsByGroup(groupId: number): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.get(`/api/group-permissions/by-group/${groupId}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching group permissions by group:', error);
      return [];
    }
  }

  static async assignPermissionToGroup(data: {
    group: number;
    permission: number;
    granted?: boolean;
  }): Promise<GroupPermission> {
    try {
      const response = await axiosInstance.post('/api/group-permissions/', data);
      return response.data;
    } catch (error) {
      console.error('Error assigning permission to group:', error);
      throw error;
    }
  }

  static async updateGroupPermission(id: number, data: Partial<GroupPermission>): Promise<GroupPermission> {
    try {
      const response = await axiosInstance.patch(`/api/group-permissions/${id}/`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating group permission:', error);
      throw error;
    }
  }

  static async removePermissionFromGroup(id: number): Promise<void> {
    try {
      await axiosInstance.delete(`/api/group-permissions/${id}/`);
    } catch (error) {
      console.error('Error removing permission from group:', error);
      throw error;
    }
  }

  static async bulkUpdateGroupPermissions(groupId: number, permissions: {
    permission_id: number;
    granted: boolean;
  }[]): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.post(`/api/group-permissions/bulk-update/${groupId}/`, {
        permissions
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk updating group permissions:', error);
      throw error;
    }
  }

  // Advanced Bulk Operations
  static async bulkRemoveUsersFromGroups(data: {
    user_ids: number[];
    group_ids: number[];
  }): Promise<void> {
    try {
      await axiosInstance.post('/api/user-groups/bulk-remove/', data);
    } catch (error) {
      console.error('Error bulk removing users from groups:', error);
      throw error;
    }
  }

  static async bulkUpdateUserGroupStatus(data: {
    assignment_ids: number[];
    is_active: boolean;
  }): Promise<UserGroup[]> {
    try {
      const response = await axiosInstance.post('/api/user-groups/bulk-update-status/', data);
      return response.data;
    } catch (error) {
      console.error('Error bulk updating user-group status:', error);
      throw error;
    }
  }

  static async bulkRevokeGroupPermissions(groupId: number, permissionIds: number[]): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.post(`/api/group-permissions/bulk-revoke/${groupId}/`, {
        permission_ids: permissionIds
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk revoking group permissions:', error);
      throw error;
    }
  }

  static async bulkGrantGroupPermissions(groupId: number, permissionIds: number[]): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.post(`/api/group-permissions/bulk-grant/${groupId}/`, {
        permission_ids: permissionIds
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk granting group permissions:', error);
      throw error;
    }
  }

  // Advanced Permission Management
  static async getUserPermissionsByResource(userId: number, resource: string): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/permissions/by-resource/`, {
        params: { resource }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user permissions by resource:', error);
      return [];
    }
  }

  static async getGroupPermissionsByResource(groupId: number, resource: string): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get(`/api/groups/${groupId}/permissions/by-resource/`, {
        params: { resource }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching group permissions by resource:', error);
      return [];
    }
  }

  static async getUsersWithPermission(resource: string, action: string): Promise<User[]> {
    try {
      const response = await axiosInstance.get('/api/users/with-permission/', {
        params: { resource, action }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching users with permission:', error);
      return [];
    }
  }

  static async getGroupsWithPermission(resource: string, action: string): Promise<Group[]> {
    try {
      const response = await axiosInstance.get('/api/groups/with-permission/', {
        params: { resource, action }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching groups with permission:', error);
      return [];
    }
  }

  // Permission Inheritance and Hierarchy
  static async getUserPermissionSources(userId: number, permissionId: number): Promise<{
    permission: Permission;
    sources: Array<{
      type: 'direct' | 'group';
      source_id?: number;
      source_name?: string;
      granted: boolean;
    }>;
  }> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/permission-sources/${permissionId}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user permission sources:', error);
      throw error;
    }
  }

  static async getPermissionHierarchy(): Promise<{
    resources: Array<{
      name: string;
      actions: string[];
      dependencies: string[];
    }>;
  }> {
    try {
      const response = await axiosInstance.get('/api/permissions/hierarchy/');
      return response.data;
    } catch (error) {
      console.error('Error fetching permission hierarchy:', error);
      return { resources: [] };
    }
  }

  // Statistics and Analytics
  static async getRBACStatistics(): Promise<{
    total_users: number;
    total_groups: number;
    total_permissions: number;
    active_assignments: number;
    users_with_groups: number;
    groups_with_permissions: number;
    permission_distribution: Array<{
      resource: string;
      permission_count: number;
      user_count: number;
    }>;
    group_distribution: Array<{
      group_name: string;
      user_count: number;
      permission_count: number;
    }>;
  }> {
    try {
      const response = await axiosInstance.get('/api/rbac/statistics/');
      return response.data;
    } catch (error) {
      console.error('Error fetching RBAC statistics:', error);
      return {
        total_users: 0,
        total_groups: 0,
        total_permissions: 0,
        active_assignments: 0,
        users_with_groups: 0,
        groups_with_permissions: 0,
        permission_distribution: [],
        group_distribution: [],
      };
    }
  }

  static async getUserActivityStatistics(userId: number, days: number = 30): Promise<{
    user: User;
    total_actions: number;
    actions_by_resource: Array<{
      resource: string;
      action_count: number;
      last_action: string;
    }>;
    permission_usage: Array<{
      permission: string;
      usage_count: number;
      last_used: string;
    }>;
    group_changes: Array<{
      group_name: string;
      action: 'added' | 'removed';
      date: string;
      changed_by: string;
    }>;
  }> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/activity-statistics/`, {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user activity statistics:', error);
      throw error;
    }
  }

  static async getGroupActivityStatistics(groupId: number, days: number = 30): Promise<{
    group: Group;
    total_users: number;
    active_users: number;
    permission_changes: Array<{
      permission_name: string;
      action: 'granted' | 'revoked';
      date: string;
      changed_by: string;
    }>;
    user_changes: Array<{
      user_email: string;
      action: 'added' | 'removed';
      date: string;
      changed_by: string;
    }>;
    usage_statistics: Array<{
      resource: string;
      access_count: number;
      unique_users: number;
    }>;
  }> {
    try {
      const response = await axiosInstance.get(`/api/groups/${groupId}/activity-statistics/`, {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching group activity statistics:', error);
      throw error;
    }
  }

  // Advanced Permission Validation
  static async validateUserPermissions(userId: number, permissions: Array<{
    resource: string;
    action: string;
  }>): Promise<Array<{
    resource: string;
    action: string;
    has_permission: boolean;
    source: 'direct' | 'group' | 'none';
    source_details?: string;
  }>> {
    try {
      const response = await axiosInstance.post(`/api/users/${userId}/validate-permissions/`, {
        permissions
      });
      return response.data;
    } catch (error) {
      console.error('Error validating user permissions:', error);
      return permissions.map(p => ({
        ...p,
        has_permission: false,
        source: 'none' as const
      }));
    }
  }

  static async checkResourceAccess(userId: number, resource: string): Promise<{
    has_access: boolean;
    available_actions: string[];
    denied_actions: string[];
    access_level: 'none' | 'read' | 'write' | 'admin';
  }> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/resource-access/${resource}/`);
      return response.data;
    } catch (error) {
      console.error('Error checking resource access:', error);
      return {
        has_access: false,
        available_actions: [],
        denied_actions: [],
        access_level: 'none'
      };
    }
  }

  // Permission Templates and Presets
  static async getPermissionTemplates(): Promise<Array<{
    id: number;
    name: string;
    description: string;
    permissions: Permission[];
    category: string;
  }>> {
    try {
      const response = await axiosInstance.get('/api/permission-template/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Error fetching permission templates:', error);
      return [];
    }
  }

  static async applyPermissionTemplate(groupId: number, templateId: number): Promise<GroupPermission[]> {
    try {
      const response = await axiosInstance.post(`/api/groups/${groupId}/apply-template/`, {
        template_id: templateId
      });
      return response.data;
    } catch (error) {
      console.error('Error applying permission template:', error);
      throw error;
    }
  }

  static async createPermissionTemplate(data: {
    name: string;
    description: string;
    permission_ids: number[];
    category: string;
  }): Promise<{
    id: number;
    name: string;
    description: string;
    permissions: Permission[];
    category: string;
  }> {
    try {
      const response = await axiosInstance.post('/api/permission-template/', data);
      return response.data;
    } catch (error) {
      console.error('Error creating permission template:', error);
      throw error;
    }
  }

  // Group Hierarchy and Inheritance
  static async getGroupHierarchy(): Promise<Array<{
    id: number;
    name: string;
    parent_id?: number;
    children: Array<{
      id: number;
      name: string;
      user_count: number;
    }>;
    inherited_permissions: Permission[];
    direct_permissions: Permission[];
  }>> {
    try {
      const response = await axiosInstance.get('/api/groups/hierarchy/');
      return response.data;
    } catch (error) {
      console.error('Error fetching group hierarchy:', error);
      return [];
    }
  }

  static async setGroupParent(groupId: number, parentId: number | null): Promise<Group> {
    try {
      const response = await axiosInstance.patch(`/api/groups/${groupId}/set-parent/`, {
        parent_id: parentId
      });
      return response.data;
    } catch (error) {
      console.error('Error setting group parent:', error);
      throw error;
    }
  }

  // Audit and Compliance
  static async getPermissionAuditTrail(filters: {
    user_id?: number;
    group_id?: number;
    permission_id?: number;
    action?: 'granted' | 'revoked' | 'modified';
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    results: Array<{
      id: number;
      timestamp: string;
      action: string;
      user_id?: number;
      group_id?: number;
      permission_id?: number;
      changed_by: User;
      details: Record<string, any>;
      ip_address?: string;
      user_agent?: string;
    }>;
    count: number;
    next?: string;
    previous?: string;
  }> {
    try {
      const response = await axiosInstance.get('/api/rbac/audit-trail/', {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching permission audit trail:', error);
      return { results: [], count: 0 };
    }
  }

  static async generateComplianceReport(params: {
    report_type: 'user_permissions' | 'group_permissions' | 'access_review' | 'orphaned_permissions';
    start_date?: string;
    end_date?: string;
    include_inactive?: boolean;
    format?: 'json' | 'csv' | 'pdf';
  }): Promise<Blob | any> {
    try {
      const response = await axiosInstance.get('/api/rbac/compliance-report/', {
        params,
        responseType: params.format === 'json' ? 'json' : 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error generating compliance report:', error);
      throw error;
    }
  }

  // Session and Access Management
  static async getUserActiveSessions(userId: number): Promise<Array<{
    session_id: string;
    ip_address: string;
    user_agent: string;
    login_time: string;
    last_activity: string;
    is_current: boolean;
  }>> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/active-sessions/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user active sessions:', error);
      return [];
    }
  }

  static async revokeUserSession(userId: number, sessionId: string): Promise<void> {
    try {
      await axiosInstance.post(`/api/users/${userId}/revoke-session/`, {
        session_id: sessionId
      });
    } catch (error) {
      console.error('Error revoking user session:', error);
      throw error;
    }
  }

  static async revokeAllUserSessions(userId: number, exceptCurrent: boolean = true): Promise<void> {
    try {
      await axiosInstance.post(`/api/users/${userId}/revoke-all-sessions/`, {
        except_current: exceptCurrent
      });
    } catch (error) {
      console.error('Error revoking all user sessions:', error);
      throw error;
    }
  }

  // Advanced Search and Filtering
  static async searchUsers(query: {
    search?: string;
    group_ids?: number[];
    permission_ids?: number[];
    is_active?: boolean;
    has_groups?: boolean;
    last_login_before?: string;
    last_login_after?: string;
    page?: number;
    limit?: number;
    ordering?: string;
  }): Promise<{
    results: User[];
    count: number;
    next?: string;
    previous?: string;
    facets: {
      groups: Array<{ id: number; name: string; count: number }>;
      permissions: Array<{ id: number; name: string; count: number }>;
      status: Array<{ status: string; count: number }>;
    };
  }> {
    try {
      const response = await axiosInstance.get('/api/users/search/', {
        params: query
      });
      return response.data;
    } catch (error) {
      console.error('Error searching users:', error);
      return { results: [], count: 0, facets: { groups: [], permissions: [], status: [] } };
    }
  }

  static async searchGroups(query: {
    search?: string;
    permission_ids?: number[];
    is_active?: boolean;
    has_users?: boolean;
    user_count_min?: number;
    user_count_max?: number;
    page?: number;
    limit?: number;
    ordering?: string;
  }): Promise<{
    results: Group[];
    count: number;
    next?: string;
    previous?: string;
    facets: {
      permissions: Array<{ id: number; name: string; count: number }>;
      user_counts: Array<{ range: string; count: number }>;
    };
  }> {
    try {
      const response = await axiosInstance.get('/api/groups/search/', {
        params: query
      });
      return response.data;
    } catch (error) {
      console.error('Error searching groups:', error);
      return { results: [], count: 0, facets: { permissions: [], user_counts: [] } };
    }
  }

  // Import/Export Operations
  static async exportUserPermissions(params: {
    user_ids?: number[];
    group_ids?: number[];
    include_effective?: boolean;
    format: 'csv' | 'excel' | 'json';
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get('/api/rbac/export/user-permissions/', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting user permissions:', error);
      throw error;
    }
  }

  static async importUserPermissions(file: File, options: {
    update_existing?: boolean;
    create_missing_groups?: boolean;
    dry_run?: boolean;
  }): Promise<{
    success: boolean;
    processed: number;
    created: number;
    updated: number;
    errors: Array<{
      row: number;
      field: string;
      message: string;
    }>;
    preview?: Array<{
      user_email: string;
      groups: string[];
      permissions: string[];
      action: 'create' | 'update' | 'skip';
    }>;
  }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('options', JSON.stringify(options));

      const response = await axiosInstance.post('/api/rbac/import/user-permissions/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error('Error importing user permissions:', error);
      throw error;
    }
  }

  static async getUserPermissionMatrix(userId: number): Promise<{
    user: User;
    groups: Group[];
    effective_permissions: Permission[];
    permission_sources: Record<string, string[]>;
  }> {
    try {
      const response = await axiosInstance.get(`/api/users/${userId}/permission-matrix/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user permission matrix:', error);
      throw error;
    }
  }

  static async getGroupPermissionMatrix(groupId: number): Promise<{
    group: Group;
    permissions: Permission[];
    users: User[];
    permission_details: Record<string, GroupPermission>;
  }> {
    try {
      const response = await axiosInstance.get(`/api/groups/${groupId}/permission-matrix/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching group permission matrix:', error);
      throw error;
    }
  }
}