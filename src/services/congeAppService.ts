import axiosInstance from '@/helpers/axiosInstance';
import {
  TypeConge,
  DemandeConge,
  SoldeConge,
  HistoriqueConge,
  JourFerie,
  CongeStats,
  EmployeStats,
  ServiceStats,
  DemandeFilters,
  SoldeFilters,
  JourFerieFilters,
  TypeCongeFilters,
  HistoriqueFilters,
  CreateTypeCongeRequest,
  UpdateTypeCongeRequest,
  CreateDemandeCongeRequest,
  UpdateDemandeCongeRequest,
  ValidationDemandeRequest,
  CreateSoldeCongeRequest,
  UpdateSoldeCongeRequest,
  BulkCreateSoldesRequest,
  CreateJourFerieRequest,
  UpdateJourFerieRequest,
  BulkImportJoursFeriesRequest,
  CalculateJoursOuvrablesRequest,
  CalculateJoursOuvrablesResponse,
  Delegation,
  CreateDelegationRequest,
} from '@/types/conge_app';
import { ApiResponse } from '@/types/user_app';

// Base API endpoints (aligned with rhBackFast backend)
const API_ENDPOINTS = {
  TYPES_CONGES: '/api/conge/types/',
  DEMANDES_CONGES: '/api/conge/demandes/',
  SOLDES_CONGES: '/api/conge/soldes/',
  HISTORIQUE_CONGES: '/api/conge/historique/',
  JOURS_FERIES: '/api/conge/jours-feries/',
  STATISTICS: '/api/conge/statistics/',
  DELEGATIONS: '/api/conge/delegations/',
};

// Normalize backend list response to ApiResponse (backend uses results/total or items/total)
function normalizeListResponse<T>(data: any): ApiResponse<T> {
  const results = data.results ?? data.items ?? [];
  const count = data.total ?? data.count ?? results.length;
  return { results, count, next: data.next, previous: data.previous };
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
      const response = await axiosInstance.get(`${endpoint}${id}/`);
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

// ============================================================================
// Types Congés Service (Exigence 1)
// ============================================================================

export const typeCongeService = {
  ...createCRUDService<TypeConge>(API_ENDPOINTS.TYPES_CONGES),

  async getWithFilters(filters: TypeCongeFilters): Promise<ApiResponse<TypeConge>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.search) params.search = filters.search;
      if (filters.report_autorise !== undefined) params.report_autorise = filters.report_autorise;

      // Ordering (e.g., "-nom" for descending, "nom" for ascending)
      if (filters.ordering) params.ordering = filters.ordering;

      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.TYPES_CONGES, { params });
      return normalizeListResponse<TypeConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Demandes Congés Service (Exigence 2)
// ============================================================================

export const demandeCongeService = {
  ...createCRUDService<DemandeConge>(API_ENDPOINTS.DEMANDES_CONGES),

  async getWithFilters(filters: DemandeFilters): Promise<ApiResponse<DemandeConge>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.search) params.search = filters.search;
      if (filters.employe_id) params.employe_id = filters.employe_id;
      if (filters.type_conge_id) params.type_conge_id = filters.type_conge_id;
      if (filters.statut) params.statut = filters.statut;
      if (filters.date_debut_min) params.date_debut_min = filters.date_debut_min;
      if (filters.date_debut_max) params.date_debut_max = filters.date_debut_max;
      if (filters.date_fin_min) params.date_fin_min = filters.date_fin_min;
      if (filters.date_fin_max) params.date_fin_max = filters.date_fin_max;
      if (filters.niveau_validation) params.niveau_validation = filters.niveau_validation;

      // Ordering (e.g., "-date_debut" for descending)
      if (filters.ordering) params.ordering = filters.ordering;

      // Expansion (e.g., "employe,type_conge")
      if (filters.expand) params.expand = filters.expand;

      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.DEMANDES_CONGES, { params });
      return normalizeListResponse<DemandeConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async approve(demandeId: number, commentaire?: string): Promise<DemandeConge> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.DEMANDES_CONGES}${demandeId}/approve/`,
        { commentaire }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async reject(demandeId: number, commentaire: string): Promise<DemandeConge> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.DEMANDES_CONGES}${demandeId}/reject/`,
        { commentaire }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async cancel(demandeId: number): Promise<DemandeConge> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.DEMANDES_CONGES}${demandeId}/cancel/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async calculateJoursOuvrables(data: CalculateJoursOuvrablesRequest): Promise<CalculateJoursOuvrablesResponse> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.DEMANDES_CONGES}calculate-jours-ouvrables/`,
        data
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async exportDemandes(params: {
    format: 'json' | 'csv' | 'excel' | 'pdf';
    filters?: DemandeFilters;
    expand?: string;
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.DEMANDES_CONGES}export/`, {
        params: { ...params.filters, format: params.format, expand: params.expand },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Soldes Congés Service (Exigence 4)
// ============================================================================

export const soldeCongeService = {
  ...createCRUDService<SoldeConge>(API_ENDPOINTS.SOLDES_CONGES),

  async getWithFilters(filters: SoldeFilters): Promise<ApiResponse<SoldeConge>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.employe_id) params.employe_id = filters.employe_id;
      if (filters.type_conge_id) params.type_conge_id = filters.type_conge_id;
      if (filters.annee) params.annee = filters.annee;
      if (filters.jours_disponibles_min) params.jours_disponibles_min = filters.jours_disponibles_min;

      // Ordering (e.g., "-jours_disponibles" for descending)
      if (filters.ordering) params.ordering = filters.ordering;

      // Expansion (e.g., "employe,type_conge")
      if (filters.expand) params.expand = filters.expand;

      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.SOLDES_CONGES, { params });
      return normalizeListResponse<SoldeConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async bulkCreate(data: BulkCreateSoldesRequest): Promise<{ created: number; errors: any[] }> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.SOLDES_CONGES}bulk-create/`,
        data
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByEmploye(employeId: number, annee?: number): Promise<ApiResponse<SoldeConge>> {
    try {
      const params: Record<string, any> = { employe_id: employeId };
      if (annee) params.annee = annee;
      const response = await axiosInstance.get(API_ENDPOINTS.SOLDES_CONGES, { params });
      return normalizeListResponse<SoldeConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async exportSoldes(params: {
    format: 'json' | 'csv' | 'excel' | 'pdf';
    filters?: SoldeFilters;
    expand?: string;
    annee: number;
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.SOLDES_CONGES}export/`, {
        params: { ...params.filters, format: params.format, expand: params.expand, annee: params.annee },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Historique Congés Service (Exigence 3.4)
// ============================================================================

export const historiqueCongeService = {
  ...createCRUDService<HistoriqueConge>(API_ENDPOINTS.HISTORIQUE_CONGES),

  async getWithFilters(filters: HistoriqueFilters): Promise<ApiResponse<HistoriqueConge>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.demande_conge_id) params.demande_conge_id = filters.demande_conge_id;
      if (filters.validateur_id) params.validateur_id = filters.validateur_id;
      if (filters.action) params.action = filters.action;
      if (filters.niveau_validation) params.niveau_validation = filters.niveau_validation;
      if (filters.date_action_min) params.date_action_min = filters.date_action_min;
      if (filters.date_action_max) params.date_action_max = filters.date_action_max;

      // Ordering (e.g., "-date_action" for descending)
      if (filters.ordering) params.ordering = filters.ordering;

      // Expansion (e.g., "validateur,demande_conge")
      if (filters.expand) params.expand = filters.expand;

      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.HISTORIQUE_CONGES, { params });
      return normalizeListResponse<HistoriqueConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByDemande(demandeId: number): Promise<ApiResponse<HistoriqueConge>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.HISTORIQUE_CONGES, {
        params: { demande_conge_id: demandeId, ordering: 'date_action' },
      });
      return normalizeListResponse<HistoriqueConge>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Jours Fériés Service (Exigence 5)
// ============================================================================

export const jourFerieService = {
  ...createCRUDService<JourFerie>(API_ENDPOINTS.JOURS_FERIES),

  async getWithFilters(filters: JourFerieFilters): Promise<ApiResponse<JourFerie>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.pays) params.pays = filters.pays;
      if (filters.annee) params.annee = filters.annee;
      if (filters.recurrent !== undefined) params.recurrent = filters.recurrent;
      if (filters.date_min) params.date_min = filters.date_min;
      if (filters.date_max) params.date_max = filters.date_max;

      // Ordering (e.g., "date" for ascending)
      if (filters.ordering) params.ordering = filters.ordering;

      // Pagination
      if (filters.no_pagination) {
        params.no_pagination = true;
      } else {
        if (filters.page != null) params.skip = ((filters.page ?? 1) - 1) * (filters.limit ?? 100);
        if (filters.limit != null) params.limit = filters.limit;
      }

      const response = await axiosInstance.get(API_ENDPOINTS.JOURS_FERIES, { params });
      return normalizeListResponse<JourFerie>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async bulkImport(data: BulkImportJoursFeriesRequest): Promise<{ created: number; errors: any[] }> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.JOURS_FERIES}bulk-import/`,
        data
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByPaysAndYear(pays: string, annee: number): Promise<ApiResponse<JourFerie>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.JOURS_FERIES, {
        params: { pays, annee, ordering: 'date' },
      });
      return normalizeListResponse<JourFerie>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Statistics Service (Exigence 6)
// ============================================================================

export const congeStatisticsService = {
  async getGlobalStats(filters?: {
    date_debut?: string;
    date_fin?: string;
    service_id?: number;
  }): Promise<CongeStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.STATISTICS}global/`, {
        params: filters,
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getEmployeStats(employeId: number, annee?: number): Promise<EmployeStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.STATISTICS}employe/${employeId}/`, {
        params: { annee },
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getServiceStats(serviceId: number, filters?: {
    date_debut?: string;
    date_fin?: string;
  }): Promise<ServiceStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.STATISTICS}service/${serviceId}/`, {
        params: filters,
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async exportReport(params: {
    format: 'pdf' | 'excel';
    type: 'global' | 'employe' | 'service';
    filters?: any;
  }): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.STATISTICS}export/`, {
        params,
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Delegations Service (Exigence 3.5)
// ============================================================================

export const delegationService = {
  ...createCRUDService<Delegation>(API_ENDPOINTS.DELEGATIONS),

  async getActive(validateurId?: number): Promise<ApiResponse<Delegation>> {
    try {
      const params: Record<string, any> = { is_active: true };
      if (validateurId) params.validateur_id = validateurId;
      const response = await axiosInstance.get(API_ENDPOINTS.DELEGATIONS, { params });
      return normalizeListResponse<Delegation>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByValidateur(validateurId: number): Promise<ApiResponse<Delegation>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DELEGATIONS, {
        params: { validateur_id: validateurId },
      });
      return normalizeListResponse<Delegation>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getByDelegue(delegueId: number): Promise<ApiResponse<Delegation>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DELEGATIONS, {
        params: { delegue_id: delegueId },
      });
      return normalizeListResponse<Delegation>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};
