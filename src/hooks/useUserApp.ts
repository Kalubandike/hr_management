import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useMemo } from 'react';
import { setToastAction } from '@/store/actions/appActions';
import { 
  serviceService, 
  posteService, 
  employeService, 
  contratService, 
  documentService, 
  userService, 
  auditLogService, 
  historiqueContratService,
  groupService,
  permissionService,
  userGroupService,
  groupPermissionService,
  dashboardService
} from '@/services/userAppService';
import { SalaryCalculatorService } from '@/services/salaryCalculatorService';
import { UserManagementApiService } from '@/services/UserManagementApiService';
import { 
  Service, 
  Poste, 
  Employe, 
  Contrat, 
  User, 
  Group, 
  GroupPermission,
  EmployeeFilters,
  ContractFilters,
  DocumentFilters,
  SalaryCalculation,
  UserGroup
} from '@/types/user_app';
import { AxiosError } from 'axios';

// Query keys for better cache management
export const QUERY_KEYS = {
  SERVICES: ['services'],
  POSTES: ['postes'],
  EMPLOYEES: ['employees'],
  CONTRACTS: ['contracts'],
  DOCUMENTS: ['documents'],
  USERS: ['users'],
  GROUPS: ['groups'],
  PERMISSIONS: ['permissions'],
  USER_GROUPS: ['user-groups'],
  GROUP_PERMISSIONS: ['group-permissions'],
  AUDIT_LOGS: ['audit-logs'],
  HISTORIQUE_CONTRATS: ['historique-contrats'],
  DASHBOARD: ['dashboard'],
  SALARY_CALCULATION: ['salary-calculation'],
} as const;

// Hook pour les Services
export const useServices = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const servicesQuery = useQuery({
    queryKey: ['services'],
    queryFn: () => serviceService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: serviceService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Service créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: AxiosError<any>) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'Erreur lors de la création du service';
      dispatch(
        setToastAction({
          severity: 'error',
          summary: 'Erreur',
          detail: message,
          life: 3000,
        })
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Service> }) => serviceService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Service modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: AxiosError<any>) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'Erreur lors de la modification du service';
      dispatch(
        setToastAction({
          severity: 'error',
          summary: 'Erreur',
          detail: message,
          life: 3000,
        })
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: serviceService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Service supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: AxiosError<any>) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'Erreur lors de la suppression d\'un service';
      dispatch(
        setToastAction({
          severity: 'error',
          summary: 'Erreur',
          detail: message,
          life: 3000,
        })
      );
    },
  });

  return {
    services: servicesQuery.data?.results || [],
    isLoading: servicesQuery.isLoading,
    error: servicesQuery.error,
    refetch: servicesQuery.refetch,
    createService: createMutation.mutate,
    updateService: updateMutation.mutate,
    deleteService: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Hook pour les Postes
export const usePostes = (serviceId?: number) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Expand relations to avoid N+1 queries: service
  // This loads the service name in a single query instead of making separate requests
  const postesQuery = useQuery({
    queryKey: ['postes', serviceId],
    queryFn: async () => {
      // Use expand=service to load service names
      const params = { expand: 'service' };
      if (serviceId) {
        Object.assign(params, { service_id: serviceId });
      }
      const response = await posteService.getAll(params);
      return response;
    },
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: posteService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['postes'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Poste créé avec succès',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Poste> }) => posteService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['postes'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Poste modifié avec succès',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: posteService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['postes'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Poste supprimé avec succès',
        life: 3000,
      }));
    },
  });

  return {
    postes: (postesQuery.data as any)?.results || [],
    isLoading: postesQuery.isLoading,
    error: postesQuery.error,
    refetch: postesQuery.refetch,
    createPoste: createMutation.mutate,
    updatePoste: updateMutation.mutate,
    deletePoste: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Hook pour les Employés
export const useEmployes = (filters?: EmployeeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Memoize API filters with expansion support
  // Expand relations to avoid N+1 queries: poste, poste.group, poste.service, responsable
  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'poste,poste.group,poste.service,responsable',
  }), [filters]);

  const employesQuery = useQuery({
    queryKey: [...QUERY_KEYS.EMPLOYEES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return employeService.getWithFilters(apiFilters);
      }
      return employeService.getAll();
    },
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: employeService.createWithUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EMPLOYEES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS }); // User is created automatically
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Employé créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création de l\'employé',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Employe> }) => employeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EMPLOYEES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Employé modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification de l\'employé',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: employeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EMPLOYEES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Employé supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression de l\'employé',
        life: 3000,
      }));
    },
  });

  const statisticsQuery = useQuery({
    queryKey: [...QUERY_KEYS.EMPLOYEES, 'statistics'],
    queryFn: () => employeService.getStatistics(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    employes: employesQuery.data?.results || [],
    totalCount: employesQuery.data?.count || 0,
    isLoading: employesQuery.isLoading,
    isFetching: employesQuery.isFetching,
    error: employesQuery.error,
    refetch: employesQuery.refetch,
    createEmploye: createMutation.mutate,
    updateEmploye: updateMutation.mutate,
    deleteEmploye: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    statistics: statisticsQuery.data,
    isLoadingStatistics: statisticsQuery.isLoading,
  };
};

// Hook pour un employé spécifique
export const useEmploye = (id: number) => {
  return useQuery({
    queryKey: ['employe', id],
    queryFn: () => employeService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook pour les Contrats
export const useContrats = (filters?: ContractFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Memoize API filters with expansion support
  // Expand relations to avoid N+1 queries: employe, employe.poste
  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'employe,employe.poste',
  }), [filters]);

  const contratsQuery = useQuery({
    queryKey: [...QUERY_KEYS.CONTRACTS, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return contratService.getWithFilters(apiFilters);
      }
      return contratService.getAll();
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: contratService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONTRACTS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HISTORIQUE_CONTRATS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Contrat créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création du contrat',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Contrat> }) => contratService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONTRACTS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HISTORIQUE_CONTRATS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Contrat modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification du contrat',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: contratService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONTRACTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Contrat supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du contrat',
        life: 3000,
      }));
    },
  });

  const statisticsQuery = useQuery({
    queryKey: [...QUERY_KEYS.CONTRACTS, 'statistics'],
    queryFn: () => contratService.getStatistics(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    contrats: contratsQuery.data?.results || [],
    totalCount: contratsQuery.data?.count || 0,
    isLoading: contratsQuery.isLoading,
    isFetching: contratsQuery.isFetching,
    error: contratsQuery.error,
    refetch: contratsQuery.refetch,
    createContrat: createMutation.mutate,
    updateContrat: updateMutation.mutate,
    deleteContrat: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    statistics: statisticsQuery.data,
    isLoadingStatistics: statisticsQuery.isLoading,
  };
};

// Hook pour les calculs de salaire
export const useSalaryCalculation = () => {
  const queryClient = useQueryClient();

  const calculateMutation = useMutation({
    mutationFn: (contractData: Partial<Contrat>) => contratService.calculateSalary(contractData),
    onError: (error: any) => {
      console.error('Erreur lors du calcul de salaire:', error);
    },
  });

  const calculateLocal = (input: any): SalaryCalculation => {
    return SalaryCalculatorService.calculateSalary(input);
  };

  return {
    calculate: calculateMutation.mutate,
    calculateLocal,
    calculation: calculateMutation.data,
    isCalculating: calculateMutation.isPending,
    error: calculateMutation.error,
    validateInput: SalaryCalculatorService.validateInput,
    getDefaultValues: SalaryCalculatorService.getDefaultValues,
    formatCurrency: SalaryCalculatorService.formatCurrency,
    getSalaryBreakdown: SalaryCalculatorService.getSalaryBreakdown,
  };
};

// Hook pour le tableau de bord
export const useDashboard = () => {
  const hrStatisticsQuery = useQuery({
    queryKey: [...QUERY_KEYS.DASHBOARD, 'hr-statistics'],
    queryFn: () => dashboardService.getHRStatistics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });

  const recentActivityQuery = useQuery({
    queryKey: [...QUERY_KEYS.DASHBOARD, 'recent-activity'],
    queryFn: () => dashboardService.getRecentActivity(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });

  return {
    statistics: hrStatisticsQuery.data,
    recentActivity: recentActivityQuery.data || [],
    isLoadingStatistics: hrStatisticsQuery.isLoading,
    isLoadingActivity: recentActivityQuery.isLoading,
    error: hrStatisticsQuery.error || recentActivityQuery.error,
    refetchStatistics: hrStatisticsQuery.refetch,
    refetchActivity: recentActivityQuery.refetch,
  };
};

// Hook pour les documents avec fonctionnalités avancées
export const useDocumentsAdvanced = (filters?: DocumentFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Memoize API filters with expansion support
  // Expand relations to avoid N+1 queries: employe
  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'employe',
  }), [filters]);

  const documentsQuery = useQuery({
    queryKey: [...QUERY_KEYS.DOCUMENTS, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return documentService.getWithFilters(apiFilters);
      }
      return documentService.getAll();
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
  });

  const expiringDocumentsQuery = useQuery({
    queryKey: [...QUERY_KEYS.DOCUMENTS, 'expiring'],
    queryFn: () => documentService.getExpiringDocuments(30),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const uploadMutation = useMutation({
    mutationFn: documentService.upload,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DOCUMENTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Document téléchargé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du téléchargement du document',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: documentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DOCUMENTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Document supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du document',
        life: 3000,
      }));
    },
  });

  const downloadDocument = async (documentId: number, fileName: string) => {
    try {
      const blob = await documentService.download(documentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du téléchargement du document',
        life: 3000,
      }));
    }
  };

  const previewDocument = async (documentId: number) => {
    try {
      const previewUrl = await documentService.preview(documentId);
      window.open(previewUrl, '_blank');
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la prévisualisation du document',
        life: 3000,
      }));
    }
  };

  return {
    documents: documentsQuery.data?.results || [],
    expiringDocuments: expiringDocumentsQuery.data?.results || [],
    totalCount: documentsQuery.data?.count || 0,
    isLoading: documentsQuery.isLoading,
    isFetching: documentsQuery.isFetching,
    isLoadingExpiring: expiringDocumentsQuery.isLoading,
    error: documentsQuery.error,
    refetch: documentsQuery.refetch,
    uploadDocument: uploadMutation.mutate,
    deleteDocument: deleteMutation.mutate,
    downloadDocument,
    previewDocument,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Hook pour les Audit Logs (lecture seule)
// Supports all backend filters: search, user_id, action, resource_type, resource_id, dates, failed_only, ordering, expand, no_pagination
export const useAuditLogs = (filters?: {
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
}) => {
  const auditLogsQuery = useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: () => filters ? auditLogService.getWithFilters(filters) : auditLogService.getAll(),
    staleTime: 2 * 60 * 1000, // 2 minutes (plus court car logs changent souvent)
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
  });

  return {
    auditLogs: auditLogsQuery.data?.results || [],
    totalRecords: auditLogsQuery.data?.count || 0,
    isLoading: auditLogsQuery.isLoading,
    error: auditLogsQuery.error,
    refetch: auditLogsQuery.refetch,
    isFetching: auditLogsQuery.isFetching,
  };
};

// Hook pour les statistiques d'audit
export const useAuditStatistics = () => {
  const statisticsQuery = useQuery({
    queryKey: ['auditStatistics'],
    queryFn: () => auditLogService.getStatistics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    statistics: statisticsQuery.data,
    isLoading: statisticsQuery.isLoading,
    error: statisticsQuery.error,
    refetch: statisticsQuery.refetch,
  };
};

// Hook pour l'activité utilisateur
export const useUserActivity = (userId: number, days: number = 30) => {
  const activityQuery = useQuery({
    queryKey: ['userActivity', userId, days],
    queryFn: () => auditLogService.getUserActivity(userId, days),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    activity: activityQuery.data,
    isLoading: activityQuery.isLoading,
    error: activityQuery.error,
    refetch: activityQuery.refetch,
  };
};

// Hook pour l'activité des ressources
export const useResourceActivity = (resourceType: string, resourceId?: string) => {
  const activityQuery = useQuery({
    queryKey: ['resourceActivity', resourceType, resourceId],
    queryFn: () => auditLogService.getResourceActivity(resourceType, resourceId),
    enabled: !!resourceType,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    activity: activityQuery.data,
    isLoading: activityQuery.isLoading,
    error: activityQuery.error,
    refetch: activityQuery.refetch,
  };
};

// Hook pour les Historique Contrats
export const useHistoriqueContrats = (contratId?: number) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const historiqueQuery = useQuery({
    queryKey: ['historiqueContrats', contratId],
    queryFn: async () => {
      if (!contratId) return { results: [] };
      const response = await historiqueContratService.getByContrat(contratId);
      return response;
    },
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: historiqueContratService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['historiqueContrats'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Historique créé avec succès',
        life: 3000,
      }));
    },
  });

  return {
    historiqueContrats: (historiqueQuery.data as any)?.results || [],
    isLoading: historiqueQuery.isLoading,
    error: historiqueQuery.error,
    refetch: historiqueQuery.refetch,
    createHistorique: createMutation.mutate,
    isCreating: createMutation.isPending,
  };
};

// Hook pour les Groups (User Management)
// Supports backend parameters: skip, limit, search, ordering, expand, no_pagination
// Examples:
//   useGroups() - Load all groups (backward compatible)
//   useGroups({ page: 1, limit: 10 }) - Paginated groups
//   useGroups({ search: 'admin', ordering: 'name' }) - Search and sort
//   useGroups({ expand: 'users', no_pagination: true }) - Load all with expanded relations
export const useGroups = (params?: {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
}) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const groupsQuery = useQuery({
    queryKey: ['groups', params],
    queryFn: () => groupService.getAll(params),
    staleTime: 10 * 60 * 1000, // 10 minutes (groups change less frequently)
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
  });

  const createMutation = useMutation({
    mutationFn: groupService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Groupe créé avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la création du groupe',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Group> }) => groupService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Groupe modifié avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la modification du groupe',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: groupService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Groupe supprimé avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la suppression du groupe',
        life: 3000,
      }));
    },
  });

  return {
    groups: groupsQuery.data?.results || [],
    totalCount: groupsQuery.data?.count || 0,
    isLoading: groupsQuery.isLoading,
    isFetching: groupsQuery.isFetching,
    error: groupsQuery.error,
    refetch: groupsQuery.refetch,
    createGroup: createMutation.mutate,
    updateGroup: updateMutation.mutate,
    deleteGroup: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Hook pour les Permissions (User Management - Read Only)
// Supports backend parameters: skip, limit, search, ordering, resource, expand, no_pagination
// Examples:
//   usePermissions() - Load all permissions (backward compatible)
//   usePermissions('employees') - Filter by resource (backward compatible)
//   usePermissions({ page: 1, limit: 10 }) - Paginated permissions
//   usePermissions({ search: 'employee', ordering: 'name' }) - Search and sort
//   usePermissions({ resource: 'employees' }) - Filter by resource
//   usePermissions({ expand: 'content_type', no_pagination: true }) - Load all with expanded relations
export const usePermissions = (paramsOrResource?: string | {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  resource?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
}) => {
  // Backward compatibility: if paramsOrResource is a string, treat it as resource filter
  const params = typeof paramsOrResource === 'string' 
    ? { resource: paramsOrResource }
    : paramsOrResource;

  const permissionsQuery = useQuery({
    queryKey: ['permissions', params],
    queryFn: () => permissionService.getAll(params),
    staleTime: 30 * 60 * 1000, // 30 minutes (permissions rarely change)
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
  });

  return {
    permissions: permissionsQuery.data?.results || [],
    totalCount: permissionsQuery.data?.count || 0,
    isLoading: permissionsQuery.isLoading,
    isFetching: permissionsQuery.isFetching,
    error: permissionsQuery.error,
    refetch: permissionsQuery.refetch,
  };
};

// Hook pour les User Groups (User Management)
// Supports backend parameters: skip, limit, search, ordering, expand, no_pagination
// Examples:
//   useUserGroups() - Load all user groups (backward compatible)
//   useUserGroups(userId) - Load user groups for a specific user (backward compatible)
//   useUserGroups(undefined, groupId) - Load user groups for a specific group (backward compatible)
//   useUserGroups(undefined, undefined, { page: 1, limit: 10 }) - Paginated user groups
//   useUserGroups(undefined, undefined, { search: 'admin', ordering: 'user' }) - Search and sort
//   useUserGroups(undefined, undefined, { expand: 'user,group', no_pagination: true }) - Load all with expanded relations
//   useUserGroups(userId, undefined, { expand: 'user,group' }) - Load user's groups with expansion
export const useUserGroups = (userId?: number, groupId?: number, params?: {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
}) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Memoize API params with expansion support
  // Use expand=user,group to avoid N+1 queries
  const apiParams = useMemo(() => ({
    ...params,
    expand: params?.expand || 'user,group',
  }), [params]);

  const userGroupsQuery = useQuery({
    queryKey: ['userGroups', userId, groupId, apiParams],
    queryFn: () => {
      if (userId) return userGroupService.getByUser(userId, apiParams);
      if (groupId) return userGroupService.getByGroup(groupId, apiParams);
      return userGroupService.getAll(apiParams);
    },
    staleTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
  });

  const createMutation = useMutation({
    mutationFn: userGroupService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur assigné au groupe avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de l\'assignation',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<UserGroup> }) => userGroupService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Assignation modifiée avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la modification',
        life: 3000,
      }));
    },
  });

  const bulkAssignMutation = useMutation({
    mutationFn: (data: { user_ids: number[]; group_ids: number[]; is_active?: boolean; replace_existing?: boolean }) => 
      UserManagementApiService.bulkAssignUsersToGroups(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateurs assignés avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de l\'assignation en masse',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: userGroupService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur retiré du groupe avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la suppression',
        life: 3000,
      }));
    },
  });

  return {
    userGroups: userGroupsQuery.data?.results || [],
    totalCount: userGroupsQuery.data?.count || 0,
    isLoading: userGroupsQuery.isLoading,
    isFetching: userGroupsQuery.isFetching,
    error: userGroupsQuery.error,
    refetch: userGroupsQuery.refetch,
    assignUserToGroup: createMutation.mutate,
    updateUserGroup: updateMutation.mutate,
    bulkAssignUsers: bulkAssignMutation.mutate,
    bulkAssignUsersToGroups: bulkAssignMutation.mutate, // Alias for compatibility
    removeUserFromGroup: deleteMutation.mutate,
    isAssigning: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isBulkAssigning: bulkAssignMutation.isPending,
    isRemoving: deleteMutation.isPending,
  };
};

// Hook pour les Group Permissions (User Management)
// Supports backend parameters: skip, limit, search, ordering, expand, no_pagination
// Examples:
//   useGroupPermissions() - Load all group permissions (backward compatible)
//   useGroupPermissions(groupId) - Load group permissions for a specific group (backward compatible)
//   useGroupPermissions(undefined, { page: 1, limit: 10 }) - Paginated group permissions
//   useGroupPermissions(undefined, { search: 'employee', ordering: 'group' }) - Search and sort
//   useGroupPermissions(undefined, { expand: 'group,permission', no_pagination: true }) - Load all with expanded relations
//   useGroupPermissions(groupId, { expand: 'group,permission' }) - Load group's permissions with expansion
export const useGroupPermissions = (groupId?: number, params?: {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
}) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Memoize API params with expansion support
  // Use expand=group,permission to avoid N+1 queries
  const apiParams = useMemo(() => ({
    ...params,
    expand: params?.expand || 'group,permission',
  }), [params]);

  const groupPermissionsQuery = useQuery({
    queryKey: ['groupPermissions', groupId, apiParams],
    queryFn: () => groupId ? groupPermissionService.getByGroup(groupId, apiParams) : groupPermissionService.getAll(apiParams),
    staleTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data for better UX
  });

  const createMutation = useMutation({
    mutationFn: groupPermissionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupPermissions'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Permission accordée au groupe avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de l\'attribution de la permission',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<GroupPermission> }) => groupPermissionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupPermissions'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Permission modifiée avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la modification de la permission',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: groupPermissionService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupPermissions'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Permission retirée du groupe avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la suppression de la permission',
        life: 3000,
      }));
    },
  });

  return {
    groupPermissions: groupPermissionsQuery.data?.results || [],
    totalCount: groupPermissionsQuery.data?.count || 0,
    isLoading: groupPermissionsQuery.isLoading,
    isFetching: groupPermissionsQuery.isFetching,
    error: groupPermissionsQuery.error,
    refetch: groupPermissionsQuery.refetch,
    grantPermissionToGroup: createMutation.mutate,
    updateGroupPermission: updateMutation.mutate,
    revokePermissionFromGroup: deleteMutation.mutate,
    isGranting: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isRevoking: deleteMutation.isPending,
  };
};

// Hook pour les Users (User Management)
export const useUsers = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur créé avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la création de l\'utilisateur',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<User> }) => userService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur modifié avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la modification de l\'utilisateur',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: userService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur supprimé avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la suppression de l\'utilisateur',
        life: 3000,
      }));
    },
  });

  return {
    users: usersQuery.data?.results || [],
    isLoading: usersQuery.isLoading,
    error: usersQuery.error,
    refetch: usersQuery.refetch,
    createUser: createMutation.mutate,
    updateUser: updateMutation.mutate,
    deleteUser: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Hook pour les Documents (basic version for backward compatibility)
export const useDocuments = (employeeId?: number) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const documentsQuery = useQuery({
    queryKey: [...QUERY_KEYS.DOCUMENTS, employeeId],
    queryFn: () => {
      if (employeeId) {
        return documentService.getByEmploye(employeeId);
      }
      return documentService.getAll();
    },
    staleTime: 5 * 60 * 1000,
  });

  const uploadMutation = useMutation({
    mutationFn: documentService.upload,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DOCUMENTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Document téléchargé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du téléchargement du document',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: documentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DOCUMENTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Document supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du document',
        life: 3000,
      }));
    },
  });

  return {
    documents: documentsQuery.data?.results || [],
    isLoading: documentsQuery.isLoading,
    error: documentsQuery.error,
    refetch: documentsQuery.refetch,
    uploadDocument: uploadMutation.mutate,
    deleteDocument: deleteMutation.mutate,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};
// Hook pour la création complète d'employé
export const useCompleteEmployeeCreation = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const createCompleteEmployeeMutation = useMutation({
    mutationFn: UserManagementApiService.createCompleteEmployee,
    onSuccess: () => {
      // Invalider les caches pour rafraîchir les données
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EMPLOYEES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONTRACTS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DOCUMENTS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Employé créé avec succès avec toutes ses informations',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création complète de l\'employé',
        life: 5000,
      }));
    },
  });

  return {
    createCompleteEmployee: createCompleteEmployeeMutation.mutate,
    isCreating: createCompleteEmployeeMutation.isPending,
    error: createCompleteEmployeeMutation.error,
  };
};

// Hook principal qui combine tous les hooks
export const useUserApp = () => {
  const services = useServices();
  const postes = usePostes();
  const employes = useEmployes();
  const contrats = useContrats();
  const documents = useDocuments();
  const users = useUsers();
  const groups = useGroups();
  const permissions = usePermissions();
  const userGroups = useUserGroups();
  const groupPermissions = useGroupPermissions();
  const completeEmployeeCreation = useCompleteEmployeeCreation();

  return {
    // Services
    ...services,
    
    // Postes
    ...postes,
    
    // Employés
    ...employes,
    
    // Contrats
    ...contrats,
    
    // Documents
    ...documents,
    
    // Users
    ...users,
    
    // Groups
    ...groups,
    
    // Permissions
    ...permissions,
    
    // User Groups
    ...userGroups,
    
    // Group Permissions
    ...groupPermissions,
    
    // Complete Employee Creation
    ...completeEmployeeCreation,
  };
};