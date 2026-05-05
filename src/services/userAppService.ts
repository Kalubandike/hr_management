import axiosInstance from '@/helpers/axiosInstance';
import { 
  Service, 
  Poste, 
  Employe, 
  Contrat, 
  Document, 
  User, 
  HistoriqueContrat,
  Group,
  UserGroup,
  GroupPermission,
  Permission,
  AuditLog,
  ApiResponse,
  SalaryCalculation,
  EmployeeFilters,
  ContractFilters,
  DocumentFilters
} from '@/types/user_app';

// Base API endpoints (aligned with rhBackFast backend)
const API_ENDPOINTS = {
  SERVICES: '/api/services/',
  POSTES: '/api/postes/',
  EMPLOYES: '/api/employees/',
  CONTRATS: '/api/contracts/',
  DOCUMENTS: '/api/documents/',
  USERS: '/api/users/',
  AUDIT_LOGS: '/api/audit-logs',
  HISTORIQUE_CONTRATS: '/api/historique_contrat/',
  GROUPS: '/api/groups/',
  PERMISSIONS: '/api/permissions/',
  USER_GROUPS: '/api/user-groups/',
  GROUP_PERMISSIONS: '/api/group-permissions/',
};

// Normalize backend list response to ApiResponse (backend uses results/total or items/total)
function normalizeListResponse<T>(data: any): ApiResponse<T> {
  const results = data.results ?? data.items ?? [];
  const count = data.total ?? data.count ?? results.length;
  return { results, count, next: data.next, previous: data.previous };
}

// Map rhBackFast audit log to frontend AuditLog shape
function mapAuditLogFromBackend(d: any): AuditLog {
  return {
    id: d.id,
    user_id: d.user_id,
    action: d.action,
    type_ressource: d.resource_type ?? d.type_ressource,
    id_ressource: d.resource_id ?? d.id_ressource,
    anciennes_valeurs: d.old_values ?? d.anciennes_valeurs,
    nouvelles_valeurs: d.new_values ?? d.nouvelles_valeurs,
    adresse_ip: d.ip_address ?? d.adresse_ip,
    user_agent: d.user_agent,
    timestamp: d.timestamp,
  } as AuditLog;
}

// Error handling utility
export class APIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export const handleAPIError = (error: any): never => {
  if (error.response) {
    const { status, data } = error.response;
    throw new APIError(status, data.message || data.detail || 'Une erreur est survenue', data);
  } else if (error.request) {
    throw new APIError(0, 'Erreur de réseau - Impossible de contacter le serveur');
  } else {
    throw new APIError(0, error.message || 'Une erreur inattendue est survenue');
  }
};

// Generic CRUD service with error handling (rhBackFast: pagination via skip/limit, response has results + total)
const createCRUDService = <T>(endpoint: string) => ({
  async getAll(params?: Record<string, unknown>): Promise<ApiResponse<T>> {
    try {
      const p: Record<string, unknown> = { ...params };
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        p.limit = Number(p.limit);
      }
      const response = await axiosInstance.get(endpoint, { params: p });
      const data = response.data;
      if (data && (typeof data.total === 'number' || data.results || data.items)) {
        return normalizeListResponse<T>(data);
      }
      return data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getById(id: number): Promise<T> {
    try {
      const response = await axiosInstance.get(`${endpoint}${id}/?expand=poste,poste.group,poste.service,responsable`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async create(data: Partial<T>): Promise<T> {
    try {
      const response = await axiosInstance.post(endpoint, data);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async update(id: number, data: Partial<T>): Promise<T> {
    try {
      const response = await axiosInstance.put(`${endpoint}${id}/`, data);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async delete(id: number): Promise<void> {
    try {
      await axiosInstance.delete(`${endpoint}${id}/`);
    } catch (error) {
      return handleAPIError(error);
    }
  },
});

// Services (Dialog CRUD)
export const serviceService = {
  ...createCRUDService<Service>(API_ENDPOINTS.SERVICES),
};

// Postes (Dialog CRUD)
export const posteService = {
  ...createCRUDService<Poste>(API_ENDPOINTS.POSTES),
  getByService: (serviceId: number) => 
    axiosInstance.get(API_ENDPOINTS.POSTES, { params: { service_id: serviceId } }),
};

// Employés (Page CRUD)
// Backend supports: search, poste_id, service_id, statut_emploi, responsable_id, skip, limit, ordering, expand, no_pagination
export const employeService = {
  ...createCRUDService<Employe>(API_ENDPOINTS.EMPLOYES),
  
  async createWithUser(data: Partial<Employe>): Promise<{
    employee: Employe;
    user: User | null;
    group_assigned: boolean;
  }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.EMPLOYES}with-user/`, data);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
  
  async getByPoste(posteId: number, params?: Record<string, unknown>): Promise<ApiResponse<Employe>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.EMPLOYES, { 
        params: { ...params, poste_id: posteId } 
      });
      return normalizeListResponse<Employe>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByService(serviceId: number, params?: Record<string, unknown>): Promise<ApiResponse<Employe>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.EMPLOYES, { 
        params: { ...params, service_id: serviceId } 
      });
      return normalizeListResponse<Employe>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async search(query: string, params?: Record<string, unknown>): Promise<ApiResponse<Employe>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.EMPLOYES, { 
        params: { ...params, search: query } 
      });
      return normalizeListResponse<Employe>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithFilters(filters: EmployeeFilters): Promise<ApiResponse<Employe>> {
    try {
      const params: Record<string, any> = {};
      
      // Filters
      if (filters.search) params.search = filters.search;
      if (filters.posteId) params.poste_id = filters.posteId;
      if (filters.serviceId) params.service_id = filters.serviceId;
      if (filters.statut_emploi) params.statut_emploi = filters.statut_emploi;
      if (filters.responsable_id) params.responsable_id = filters.responsable_id;
      
      // Ordering (e.g., "-date_embauche" for descending, "nom" for ascending)
      if (filters.ordering) params.ordering = filters.ordering;
      
      // Expansion (e.g., "poste,poste.service,responsable,user_account")
      if (filters.expand) params.expand = filters.expand;
      
      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.EMPLOYES, { params });
      return normalizeListResponse<Employe>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getStatistics(): Promise<{
    total: number;
    active: number;
    inactive: number;
    by_service: Array<{ service: string; count: number }>;
    by_status: Array<{ status: string; count: number }>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.EMPLOYES}statistics/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Contrats (Page CRUD)
export const contratService = {
  ...createCRUDService<Contrat>(API_ENDPOINTS.CONTRATS),
  
  async getByEmploye(employeId: number): Promise<ApiResponse<Contrat>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CONTRATS, { 
        params: { employe_id: employeId } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByPoste(posteId: number): Promise<ApiResponse<Contrat>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CONTRATS, { 
        params: { employe_id__poste_id: posteId } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByService(serviceId: number): Promise<ApiResponse<Contrat>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CONTRATS, { 
        params: { employe_id__poste_id__service_id: serviceId } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithFilters(filters: ContractFilters): Promise<ApiResponse<Contrat>> {
    try {
      const params: Record<string, any> = {};
      if (filters.employeId) params.employe_id = filters.employeId;
      if (filters.type_contrat) params.type_contrat = filters.type_contrat;
      if (filters.statut) params.is_active = filters.statut === 'en_cours';
      if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
      if (filters.limit != null) params.limit = filters.limit;

      const response = await axiosInstance.get(API_ENDPOINTS.CONTRATS, { params });
      return normalizeListResponse<Contrat>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async calculateSalary(contractData: Partial<Contrat>): Promise<SalaryCalculation> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.CONTRATS}calculate-salary/`, contractData);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getActiveContracts(): Promise<ApiResponse<Contrat>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CONTRATS, { 
        params: { statut: 'en_cours' } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async generatePayrollReport(params: {
    service_id?: number;
    date_debut?: string;
    date_fin?: string;
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.CONTRATS}payroll-report/`, {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getStatistics(): Promise<{
    total: number;
    active: number;
    expired: number;
    expiring_soon: number;
    by_type: Array<{ type: string; count: number }>;
    by_status: Array<{ status: string; count: number }>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.CONTRATS}statistics/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Documents (Page CRUD)
export const documentService = {
  ...createCRUDService<Document>(API_ENDPOINTS.DOCUMENTS),
  
  async getByEmploye(employeId: number): Promise<ApiResponse<Document>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DOCUMENTS, { 
        params: { employe_id: employeId } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithFilters(filters: DocumentFilters): Promise<ApiResponse<Document>> {
    try {
      const params: Record<string, any> = {};
      if (filters.employeId) params.employe_id = filters.employeId;
      if (filters.document_type) params.type_document = filters.document_type;
      if (filters.expiring_soon) params.expiring_soon = filters.expiring_soon;
      if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
      if (filters.limit != null) params.limit = filters.limit;

      const response = await axiosInstance.get(API_ENDPOINTS.DOCUMENTS, { params });
      return normalizeListResponse<Document>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async upload(data: FormData): Promise<Document> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.DOCUMENTS, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async download(documentId: number): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}${documentId}/download/`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getExpiringDocuments(days: number = 30): Promise<ApiResponse<Document>> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}expiring/`, {
        params: { days }
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async preview(documentId: number): Promise<string> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}${documentId}/preview/`);
      return response.data.preview_url;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getVersions(documentId: number): Promise<any[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}${documentId}/versions/`);
      return response.data.results || response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  async getAccessLogs(documentId: number): Promise<any[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}${documentId}/access-logs/`);
      return response.data.results || response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  async logAccess(documentId: number, accessData: {
    access_type: 'VIEW' | 'DOWNLOAD' | 'EDIT' | 'DELETE';
    timestamp: string;
  }): Promise<void> {
    try {
      await axiosInstance.post(`${API_ENDPOINTS.DOCUMENTS}${documentId}/log-access/`, accessData);
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  async restoreVersion(documentId: number, versionId: number): Promise<Document> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.DOCUMENTS}${documentId}/restore-version/`, {
        version_id: versionId
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },

  async compareVersions(documentId: number, version1Id: number, version2Id: number): Promise<{
    differences: any[];
    version1: any;
    version2: any;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DOCUMENTS}${documentId}/compare-versions/`, {
        params: { version1: version1Id, version2: version2Id }
      });
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  },
};

// Users (Page CRUD)
export const userService = {
  ...createCRUDService<User>(API_ENDPOINTS.USERS),
};

// Audit Logs (rhBackFast: /api/audit-logs, response has items/total)
// Backend supports: skip, limit, user_id, action, resource_type, resource_id, start_date, end_date, search, failed_only, ordering, expand
export const auditLogService = {
  async getAll(params?: Record<string, unknown>): Promise<ApiResponse<AuditLog>> {
    try {
      const p: Record<string, any> = { ...(params as object) };
      // Convert page to skip for backend pagination
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page; // Remove page param, backend uses skip
      }
      const response = await axiosInstance.get(API_ENDPOINTS.AUDIT_LOGS, { params: p });
      const data = response.data;
      const results = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      return normalizeListResponse<AuditLog>({ results, total: data.total });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getById(id: number): Promise<AuditLog> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/${id}`);
      return mapAuditLogFromBackend(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByUser(userId: number, params?: Record<string, unknown>): Promise<ApiResponse<AuditLog>> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/users/${userId}`, { params });
      const data = response.data;
      const results = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      return normalizeListResponse<AuditLog>({ results, total: data.total });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByResource(resource: string, params?: Record<string, unknown>): Promise<ApiResponse<AuditLog>> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/resources/${resource}`, { params });
      const data = response.data;
      const results = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      return normalizeListResponse<AuditLog>({ results, total: data.total });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByAction(action: string, params?: Record<string, unknown>): Promise<ApiResponse<AuditLog>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.AUDIT_LOGS, { params: { ...params, action } });
      const data = response.data;
      const results = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      return normalizeListResponse<AuditLog>({ results, total: data.total });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithFilters(filters: {
    search?: string;
    user_id?: number;
    action?: string;
    type_ressource?: string;
    resource_id?: string;
    start_date?: string;
    end_date?: string;
    failed_only?: boolean;
    ordering?: string;
    expand?: string;
    no_pagination?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<AuditLog>> {
    try {
      const params: Record<string, any> = {};
      
      // Filters
      if (filters.search) params.search = filters.search;
      if (filters.user_id) params.user_id = filters.user_id;
      if (filters.action) params.action = filters.action;
      if (filters.type_ressource) params.resource_type = filters.type_ressource;
      if (filters.resource_id) params.resource_id = filters.resource_id;
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.failed_only) params.failed_only = filters.failed_only;
      
      // Ordering (e.g., "-timestamp" for descending)
      if (filters.ordering) params.ordering = filters.ordering;
      
      // Expansion (e.g., "user" to include user details)
      if (filters.expand) params.expand = filters.expand;
      
      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 50);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.AUDIT_LOGS, { params });
      const data = response.data;
      const results = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      return normalizeListResponse<AuditLog>({ results, total: data.total });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getStatistics(): Promise<{
    total_logs: number;
    logs_by_action: Array<{ action: string; count: number }>;
    logs_by_resource: Array<{ resource: string; count: number }>;
    logs_by_user: Array<{ user_email: string; count: number }>;
    recent_activity: AuditLog[];
    daily_activity: Array<{ date: string; count: number }>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/stats`, { params: { days: 7 } });
      const d = response.data;
      const actionsByType = d.actions_by_type ?? {};
      return {
        total_logs: d.total_logs ?? 0,
        logs_by_action: Object.entries(actionsByType).map(([action, count]) => ({ action, count: Number(count) })),
        logs_by_resource: (d.logs_by_resource && Object.entries(d.logs_by_resource).map(([resource, count]) => ({ resource, count: Number(count) }))) ?? [],
        logs_by_user: (d.top_users && Object.entries(d.top_users).map(([user_email, count]) => ({ user_email: String(user_email), count: Number(count) }))) ?? [],
        recent_activity: [],
        daily_activity: [],
      };
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async exportLogs(params: {
    start_date?: string;
    end_date?: string;
    user_id?: number;
    action?: string;
    type_ressource?: string;
    format?: 'pdf' | 'excel' | 'csv';
    search?: string;
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/export/`, {
        params: { ...params, resource_type: params.type_ressource },
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getResourceTypes(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/resource-types/`);
      return response.data ?? [];
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getActionTypes(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/action-types/`);
      return response.data ?? [];
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getUserActivity(userId: number, days: number = 30): Promise<{
    user: any;
    total_actions: number;
    actions_by_type: Array<{ action: string; count: number }>;
    recent_logs: AuditLog[];
    daily_activity: Array<{ date: string; count: number }>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/users/${userId}`, {
        params: { limit: 100 }
      });
      const data = response.data;
      const recent_logs = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      const actions_by_type: Record<string, number> = {};
      recent_logs.forEach((log: AuditLog) => {
        actions_by_type[log.action] = (actions_by_type[log.action] ?? 0) + 1;
      });
      return {
        user: null,
        total_actions: data.total ?? recent_logs.length,
        actions_by_type: Object.entries(actions_by_type).map(([action, count]) => ({ action, count })),
        recent_logs,
        daily_activity: [],
      };
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getResourceActivity(resourceType: string, resourceId?: string): Promise<{
    resource_type: string;
    resource_id?: string;
    total_actions: number;
    actions_by_type: Array<{ action: string; count: number }>;
    recent_logs: AuditLog[];
    timeline: Array<{ date: string; action: string; user: string }>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.AUDIT_LOGS}/resources/${resourceType}`);
      const data = response.data;
      const recent_logs = (data.items ?? data.results ?? []).map(mapAuditLogFromBackend);
      const actions_by_type: Record<string, number> = {};
      recent_logs.forEach((log: AuditLog) => {
        actions_by_type[log.action] = (actions_by_type[log.action] ?? 0) + 1;
      });
      return {
        resource_type: resourceType,
        resource_id: resourceId,
        total_actions: data.total ?? recent_logs.length,
        actions_by_type: Object.entries(actions_by_type).map(([action, count]) => ({ action, count })),
        recent_logs,
        timeline: recent_logs.map((l: AuditLog) => ({ date: l.timestamp, action: l.action, user: '' })),
      };
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async createAuditLog(auditData: {
    user_id?: number;
    action: string;
    type_ressource: string;
    id_ressource?: string;
    anciennes_valeurs?: Record<string, unknown>;
    nouvelles_valeurs?: Record<string, unknown>;
    adresse_ip?: string;
    user_agent?: string;
  }): Promise<AuditLog> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.AUDIT_LOGS, {
        user_id: auditData.user_id,
        action: auditData.action,
        resource_type: auditData.type_ressource,
        resource_id: auditData.id_ressource,
        old_values: auditData.anciennes_valeurs,
        new_values: auditData.nouvelles_valeurs,
        ip_address: auditData.adresse_ip,
        user_agent: auditData.user_agent,
      });
      return mapAuditLogFromBackend(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Historique Contrats (Page CRUD)
export const historiqueContratService = {
  ...createCRUDService<HistoriqueContrat>(API_ENDPOINTS.HISTORIQUE_CONTRATS),
  getByContrat: (contratId: number) => 
    axiosInstance.get(API_ENDPOINTS.HISTORIQUE_CONTRATS, { params: { contrat_id: contratId } }),
  getByEmploye: (employeId: number) => 
    axiosInstance.get(API_ENDPOINTS.HISTORIQUE_CONTRATS, { params: { contrat_id__employe_id: employeId } }),
};

// Groups (User Management)
export const groupService = {
  ...createCRUDService<Group>(API_ENDPOINTS.GROUPS),
  
  async getActive(): Promise<ApiResponse<Group>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.GROUPS, { 
        params: { is_active: true } 
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithUsers(groupId: number): Promise<Group & { users: User[] }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.GROUPS}${groupId}/with-users/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getWithPermissions(groupId: number): Promise<Group & { permissions: Permission[] }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.GROUPS}${groupId}/with-permissions/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Permissions (User Management - Read Only)
// Backend supports: skip, limit, search, ordering, resource, expand, no_pagination
export const permissionService = {
  async getAll(params?: Record<string, unknown>): Promise<ApiResponse<Permission>> {
    try {
      const p: Record<string, unknown> = { ...params };
      // Convert page to skip for backend pagination
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(API_ENDPOINTS.PERMISSIONS, { params: p });
      return normalizeListResponse<Permission>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getById(id: number): Promise<Permission> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PERMISSIONS}${id}/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByResource(resource: string): Promise<ApiResponse<Permission>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.PERMISSIONS, { 
        params: { resource } 
      });
      return normalizeListResponse<Permission>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getResourceList(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PERMISSIONS}resources/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// User Groups (User Management)
export const userGroupService = {
  ...createCRUDService<UserGroup>(API_ENDPOINTS.USER_GROUPS),
  
  // Override getAll to support backend parameters: skip, limit, search, ordering, expand, no_pagination
  async getAll(params?: {
    skip?: number;
    limit?: number;
    search?: string;
    ordering?: string;
    expand?: string;
    no_pagination?: boolean;
    page?: number;
  }): Promise<ApiResponse<UserGroup>> {
    try {
      const p: Record<string, unknown> = { ...params };
      // Convert page/limit to skip/limit for backend
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(API_ENDPOINTS.USER_GROUPS, { params: p });
      const data = response.data;
      if (data && (typeof data.total === 'number' || data.results || data.items)) {
        return normalizeListResponse<UserGroup>(data);
      }
      return data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
  
  async getByUser(userId: number, params?: {
    skip?: number;
    limit?: number;
    search?: string;
    ordering?: string;
    expand?: string;
    no_pagination?: boolean;
    page?: number;
  }): Promise<ApiResponse<UserGroup>> {
    try {
      const p: Record<string, unknown> = { ...params };
      // Convert page/limit to skip/limit for backend
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(`${API_ENDPOINTS.USER_GROUPS}by-user/${userId}/`, { params: p });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByGroup(groupId: number, params?: {
    skip?: number;
    limit?: number;
    search?: string;
    ordering?: string;
    expand?: string;
    no_pagination?: boolean;
    page?: number;
  }): Promise<ApiResponse<UserGroup>> {
    try {
      const p: Record<string, unknown> = { ...params };
      // Convert page/limit to skip/limit for backend
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(`${API_ENDPOINTS.USER_GROUPS}by-group/${groupId}/`, { params: p });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async bulkAssign(data: { group_id: number; user_ids: number[] }): Promise<void> {
    try {
      await axiosInstance.post(`${API_ENDPOINTS.USER_GROUPS}bulk-assign/`, data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async bulkRemove(data: { group_id: number; user_ids: number[] }): Promise<void> {
    try {
      await axiosInstance.post(`${API_ENDPOINTS.USER_GROUPS}bulk-remove/`, data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getUserEffectivePermissions(userId: number): Promise<Permission[]> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.GROUP_PERMISSIONS}users/${userId}/permissions`
      );
      const data = response.data;
      return (data?.permissions ?? []).map((p: any) => ({
        id: p.id,
        codename: p.codename,
        name: p.name,
        content_type: p.content_type,
        resource: p.resource,
        action: p.action,
        description: p.description,
      }));
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Group Permissions (User Management)
export const groupPermissionService = {
  ...createCRUDService<GroupPermission>(API_ENDPOINTS.GROUP_PERMISSIONS),
  
  async getByGroup(groupId: number, params?: Record<string, unknown>): Promise<ApiResponse<GroupPermission>> {
    try {
      const p: Record<string, unknown> = { ...params, group: groupId };
      // Convert page/limit to skip/limit for backend
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(API_ENDPOINTS.GROUP_PERMISSIONS, { params: p });
      return normalizeListResponse<GroupPermission>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByPermission(permissionId: number, params?: Record<string, unknown>): Promise<ApiResponse<GroupPermission>> {
    try {
      const p: Record<string, unknown> = { ...params, permission: permissionId };
      // Convert page/limit to skip/limit for backend
      if (p?.page != null && p?.limit != null) {
        p.skip = (Number(p.page) - 1) * Number(p.limit);
        delete p.page;
      }
      const response = await axiosInstance.get(API_ENDPOINTS.GROUP_PERMISSIONS, { params: p });
      return normalizeListResponse<GroupPermission>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async bulkUpdate(groupId: number, permissions: Array<{ permission_id: number; granted: boolean }>): Promise<void> {
    try {
      await axiosInstance.post(`${API_ENDPOINTS.GROUP_PERMISSIONS}bulk-update/`, {
        group_id: groupId,
        permissions
      });
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getPermissionMatrix(): Promise<{
    groups: Group[];
    permissions: Permission[];
    matrix: Record<string, Record<string, boolean>>;
  }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.GROUP_PERMISSIONS}matrix/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// Dashboard and Statistics Service
export const dashboardService = {
  async getHRStatistics(): Promise<{
    employees: {
      total: number;
      active: number;
      inactive: number;
      by_service: Array<{ service: string; count: number }>;
      by_status: Array<{ status: string; count: number }>;
    };
    contracts: {
      total: number;
      by_type: Array<{ type: string; count: number }>;
      expiring_soon: number;
    };
    documents: {
      total: number;
      expiring_soon: number;
      by_type: Array<{ type: string; count: number }>;
    };
    users: {
      total: number;
      active: number;
      by_group: Array<{ group: string; count: number }>;
    };
  }> {
    try {
      const response = await axiosInstance.get('/api/dashboard/hr-statistics/');
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getRecentActivity(): Promise<AuditLog[]> {
    try {
      const response = await axiosInstance.get('/api/dashboard/recent-activity/');
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};