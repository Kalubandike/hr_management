/**
 * API Service for Paie (Payroll) Management System
 * 
 * This service handles all API calls to the rhBackFast backend for payroll operations.
 * Follows the same patterns as congeAppService.ts and userAppService.ts.
 */

import axiosInstance from '@/helpers/axiosInstance';
import {
  Alert,
  RetenueEmploye,
  PeriodePaie,
  EntreePaie,
  AlertFilters,
  RetenueFilters,
  PeriodeFilters,
  EntreeFilters,
  AlertCreate,
  AlertUpdate,
  RetenueEmployeCreate,
  RetenueEmployeUpdate,
  PeriodePaieCreate,
  EntreePaieUpdate,
  PaieStats,
  PeriodeSummary,
  EmployeePayHistory,
  ComparativeAnalysis,
  TopEarner,
  AnnualSummary,
  DashboardStats,
  PaginatedResponse,
  ExportResponse,
  BulkOperationResponse,
} from '@/types/paie_app';
import { ApiResponse } from '@/types/user_app';

// Base API endpoints (aligned with rhBackFast backend)
const API_ENDPOINTS = {
  ALERTS: '/api/paie/alerts/',
  RETENUES: '/api/paie/retenues/',
  PERIODES: '/api/paie/periodes/',
  ENTREES: '/api/paie/entrees/',
  PAYROLL: '/api/paie/payroll/',
  STATISTICS: '/api/paie/statistics/',
  HISTORY: '/api/paie/history/',
};

// Normalize backend list response to ApiResponse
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
    throw new APIError(
      status,
      data.message || data.detail || 'Une erreur est survenue',
      data
    );
  } else if (error.request) {
    throw new APIError(
      0,
      'Erreur de réseau - Impossible de contacter le serveur'
    );
  } else {
    throw new APIError(0, error.message || 'Une erreur inattendue est survenue');
  }
};

// Generic CRUD service with error handling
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
// Alerts Service
// ============================================================================

export const alertService = {
  ...createCRUDService<Alert>(API_ENDPOINTS.ALERTS),

  async getWithFilters(filters: AlertFilters): Promise<ApiResponse<Alert>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.alert_type) params.alert_type = filters.alert_type;
      if (filters.severity) params.severity = filters.severity;
      if (filters.status) params.status = filters.status;
      if (filters.employe_id) params.employe_id = filters.employe_id;
      if (filters.periode_paie_id) params.periode_paie_id = filters.periode_paie_id;
      if (filters.date_debut) params.date_debut = filters.date_debut;
      if (filters.date_fin) params.date_fin = filters.date_fin;
      if (filters.search) params.search = filters.search;

      const response = await axiosInstance.get(API_ENDPOINTS.ALERTS, { params });
      return normalizeListResponse<Alert>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async sendNotification(alertId: number): Promise<void> {
    try {
      await axiosInstance.post(`${API_ENDPOINTS.ALERTS}${alertId}/send-notification/`);
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Retenues Service
// ============================================================================

export const retenueService = {
  ...createCRUDService<RetenueEmploye>(API_ENDPOINTS.RETENUES),

  async getWithFilters(filters: RetenueFilters): Promise<ApiResponse<RetenueEmploye>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.employe_id) params.employe_id = filters.employe_id;
      if (filters.type_retenue) params.type_retenue = filters.type_retenue;
      if (filters.est_active !== undefined) params.est_active = filters.est_active;
      if (filters.date_debut) params.date_debut = filters.date_debut;
      if (filters.date_fin) params.date_fin = filters.date_fin;
      if (filters.search) params.search = filters.search;

      const response = await axiosInstance.get(API_ENDPOINTS.RETENUES, { params });
      return normalizeListResponse<RetenueEmploye>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async validateRetenue(retenueData: RetenueEmployeCreate): Promise<{ valid: boolean; message?: string }> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.RETENUES}validate/`,
        retenueData
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Périodes Service
// ============================================================================

export const periodeService = {
  ...createCRUDService<PeriodePaie>(API_ENDPOINTS.PERIODES),

  async getWithFilters(filters: PeriodeFilters): Promise<ApiResponse<PeriodePaie>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.annee) params.annee = filters.annee;
      if (filters.mois) params.mois = filters.mois;
      if (filters.statut) params.statut = filters.statut;
      if (filters.date_debut) params.date_debut = filters.date_debut;
      if (filters.date_fin) params.date_fin = filters.date_fin;

      const response = await axiosInstance.get(API_ENDPOINTS.PERIODES, { params });
      return normalizeListResponse<PeriodePaie>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async processPeriode(periodeId: number): Promise<PeriodePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PERIODES}${periodeId}/process/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async finalizePeriode(periodeId: number): Promise<PeriodePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PERIODES}${periodeId}/finalize/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async approvePeriode(periodeId: number): Promise<PeriodePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PERIODES}${periodeId}/approve/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async markPeriodePaid(periodeId: number): Promise<PeriodePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PERIODES}${periodeId}/mark-paid/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async archivePeriode(periodeId: number): Promise<PeriodePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PERIODES}${periodeId}/archive/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Entrées Service
// ============================================================================

export const entreeService = {
  ...createCRUDService<EntreePaie>(API_ENDPOINTS.ENTREES),

  async getWithFilters(filters: EntreeFilters): Promise<ApiResponse<EntreePaie>> {
    try {
      const params: Record<string, any> = {};

      // Filters
      if (filters.periode_paie_id) params.periode_paie_id = filters.periode_paie_id;
      if (filters.employe_id) params.employe_id = filters.employe_id;
      if (filters.service_id) params.service_id = filters.service_id;
      if (filters.est_valide !== undefined) params.est_valide = filters.est_valide;
      if (filters.search) params.search = filters.search;

      const response = await axiosInstance.get(API_ENDPOINTS.ENTREES, { params });
      return normalizeListResponse<EntreePaie>(response.data);
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async recalculateEntree(entreeId: number): Promise<EntreePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.ENTREES}${entreeId}/recalculate/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async validateEntree(entreeId: number): Promise<EntreePaie> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.ENTREES}${entreeId}/validate/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Payroll Service (Exports & Payslips)
// ============================================================================

export const payrollService = {
  async exportExcel(periodeId: number): Promise<Blob> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.PAYROLL}export-excel/`,
        {
          params: { periode_id: periodeId },
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async exportCSV(periodeId: number): Promise<Blob> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.PAYROLL}export-csv/`,
        {
          params: { periode_id: periodeId },
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async generatePayslip(entreeId: number): Promise<Blob> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.PAYROLL}generate-payslip/${entreeId}/`,
        {
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async generatePayslipsBulk(periodeId: number): Promise<Blob> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.PAYROLL}generate-payslips-bulk/`,
        { periode_id: periodeId },
        {
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Statistics Service
// ============================================================================

export const statisticsService = {
  async getPeriodeSummary(periodeId: number): Promise<PeriodeSummary> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.STATISTICS}period-summary/`,
        {
          params: { periode_id: periodeId },
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getAnnualSummary(annee: number): Promise<AnnualSummary> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.STATISTICS}annual-summary/`,
        {
          params: { annee },
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getEmployeeHistory(
    employeId: number,
    months: number = 12
  ): Promise<EmployeePayHistory> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.STATISTICS}employee-history/`,
        {
          params: { employe_id: employeId, months },
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getComparativeAnalysis(
    periode1Id: number,
    periode2Id: number
  ): Promise<ComparativeAnalysis> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.STATISTICS}comparative-analysis/`,
        {
          params: { periode1_id: periode1Id, periode2_id: periode2Id },
        }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getTopEarners(limit: number = 10, serviceId?: number): Promise<TopEarner[]> {
    try {
      const params: Record<string, any> = { limit };
      if (serviceId) params.service_id = serviceId;

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.STATISTICS}top-earners/`,
        { params }
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getDashboard(): Promise<DashboardStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.STATISTICS}dashboard/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// History Service
// ============================================================================

export const historyService = {
  async getEntreeHistory(entreeId: number): Promise<any[]> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.HISTORY}entree/${entreeId}/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },

  async getRetenueHistory(retenueId: number): Promise<any[]> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.HISTORY}retenue/${retenueId}/`
      );
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  },
};

// ============================================================================
// Export all services
// ============================================================================

export const PaieAppService = {
  alerts: alertService,
  retenues: retenueService,
  periodes: periodeService,
  entrees: entreeService,
  payroll: payrollService,
  statistics: statisticsService,
  history: historyService,
};

export default PaieAppService;
