import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useMemo } from 'react';
import { setToastAction } from '@/store/actions/appActions';
import {
  typeCongeService,
  demandeCongeService,
  soldeCongeService,
  historiqueCongeService,
  jourFerieService,
  congeStatisticsService,
  delegationService,
} from '@/services/congeAppService';
import {
  TypeConge,
  DemandeConge,
  SoldeConge,
  HistoriqueConge,
  JourFerie,
  CongeStats,
  EmployeStats,
  ServiceStats,
  Delegation,
  DemandeFilters,
  SoldeFilters,
  JourFerieFilters,
  TypeCongeFilters,
  HistoriqueFilters,
  CalculateJoursOuvrablesRequest,
  BulkCreateSoldesRequest,
  BulkImportJoursFeriesRequest,
} from '@/types/conge_app';

// Query keys for better cache management
export const CONGE_QUERY_KEYS = {
  TYPES_CONGES: ['types-conges'],
  DEMANDES_CONGES: ['demandes-conges'],
  SOLDES_CONGES: ['soldes-conges'],
  HISTORIQUE_CONGES: ['historique-conges'],
  JOURS_FERIES: ['jours-feries'],
  STATISTICS: ['conge-statistics'],
  DELEGATIONS: ['delegations'],
} as const;

// ============================================================================
// Hook pour les Types de Congés (Exigence 1)
// ============================================================================

export const useTypesConges = (filters?: TypeCongeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const apiFilters = useMemo(() => filters, [filters]);

  const typesCongesQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.TYPES_CONGES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return typeCongeService.getWithFilters(apiFilters);
      }
      return typeCongeService.getAll();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (types change less frequently)
  });

  const createMutation = useMutation({
    mutationFn: typeCongeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.TYPES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Type de congé créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création du type de congé',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<TypeConge> }) => 
      typeCongeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.TYPES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Type de congé modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification du type de congé',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: typeCongeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.TYPES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Type de congé supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du type de congé',
        life: 3000,
      }));
    },
  });

  return {
    typesConges: typesCongesQuery.data?.results || [],
    totalCount: typesCongesQuery.data?.count || 0,
    isLoading: typesCongesQuery.isLoading,
    error: typesCongesQuery.error,
    refetch: typesCongesQuery.refetch,
    createTypeConge: createMutation.mutate,
    updateTypeConge: updateMutation.mutate,
    deleteTypeConge: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// ============================================================================
// Hook pour les Demandes de Congés (Exigence 2)
// ============================================================================

export const useDemandesConges = (filters?: DemandeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'employe,type_conge',
  }), [filters]);

  const demandesQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.DEMANDES_CONGES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return demandeCongeService.getWithFilters(apiFilters);
      }
      return demandeCongeService.getAll();
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: demandeCongeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.STATISTICS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande de congé créée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création de la demande',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<DemandeConge> }) => 
      demandeCongeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.HISTORIQUE_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande de congé modifiée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification de la demande',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: demandeCongeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.STATISTICS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande de congé supprimée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression de la demande',
        life: 3000,
      }));
    },
  });

  const calculateJoursOuvrablesMutation = useMutation({
    mutationFn: (data: CalculateJoursOuvrablesRequest) => 
      demandeCongeService.calculateJoursOuvrables(data),
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du calcul des jours ouvrables',
        life: 3000,
      }));
    },
  });

  return {
    demandes: demandesQuery.data?.results || [],
    totalCount: demandesQuery.data?.count || 0,
    isLoading: demandesQuery.isLoading,
    isFetching: demandesQuery.isFetching,
    error: demandesQuery.error,
    refetch: demandesQuery.refetch,
    createDemande: createMutation.mutate,
    updateDemande: updateMutation.mutate,
    deleteDemande: deleteMutation.mutate,
    calculateJoursOuvrables: calculateJoursOuvrablesMutation.mutate,
    calculatedJours: calculateJoursOuvrablesMutation.data,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isCalculating: calculateJoursOuvrablesMutation.isPending,
  };
};

// ============================================================================
// Hook pour Approuver/Rejeter les Demandes (Exigence 3)
// ============================================================================

export const useApproveRejectDemande = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const approveMutation = useMutation({
    mutationFn: ({ demandeId, commentaire }: { demandeId: number; commentaire?: string }) => 
      demandeCongeService.approve(demandeId, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.HISTORIQUE_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.STATISTICS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande approuvée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'approbation de la demande',
        life: 3000,
      }));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ demandeId, commentaire }: { demandeId: number; commentaire: string }) => 
      demandeCongeService.reject(demandeId, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.HISTORIQUE_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.STATISTICS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande rejetée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du rejet de la demande',
        life: 3000,
      }));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (demandeId: number) => demandeCongeService.cancel(demandeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DEMANDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.HISTORIQUE_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.STATISTICS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande annulée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'annulation de la demande',
        life: 3000,
      }));
    },
  });

  return {
    approveDemande: approveMutation.mutate,
    rejectDemande: rejectMutation.mutate,
    cancelDemande: cancelMutation.mutate,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending,
    isCancelling: cancelMutation.isPending,
  };
};

// ============================================================================
// Hook pour les Soldes de Congés (Exigence 4)
// ============================================================================

export const useSoldesConges = (filters?: SoldeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'employe,type_conge',
  }), [filters]);

  const soldesQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.SOLDES_CONGES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return soldeCongeService.getWithFilters(apiFilters);
      }
      return soldeCongeService.getAll();
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: soldeCongeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Solde de congé créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création du solde',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<SoldeConge> }) => 
      soldeCongeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Solde de congé modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification du solde',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: soldeCongeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Solde de congé supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du solde',
        life: 3000,
      }));
    },
  });

  const bulkCreateMutation = useMutation({
    mutationFn: (data: BulkCreateSoldesRequest) => soldeCongeService.bulkCreate(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.SOLDES_CONGES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: `${result.created} soldes créés avec succès`,
        life: 3000,
      }));
      if (result.errors.length > 0) {
        dispatch(setToastAction({
          severity: 'warning',
          summary: 'Attention',
          detail: `${result.errors.length} erreurs lors de la création`,
          life: 5000,
        }));
      }
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création en masse des soldes',
        life: 3000,
      }));
    },
  });

  return {
    soldes: soldesQuery.data?.results || [],
    totalCount: soldesQuery.data?.count || 0,
    isLoading: soldesQuery.isLoading,
    isFetching: soldesQuery.isFetching,
    error: soldesQuery.error,
    refetch: soldesQuery.refetch,
    createSolde: createMutation.mutate,
    updateSolde: updateMutation.mutate,
    deleteSolde: deleteMutation.mutate,
    bulkCreateSoldes: bulkCreateMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isBulkCreating: bulkCreateMutation.isPending,
  };
};

// ============================================================================
// Hook pour les Jours Fériés (Exigence 5)
// ============================================================================

export const useJoursFeries = (filters?: JourFerieFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const apiFilters = useMemo(() => filters, [filters]);

  const joursFeriesQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.JOURS_FERIES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return jourFerieService.getWithFilters(apiFilters);
      }
      return jourFerieService.getAll();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (jours fériés change less frequently)
  });

  const createMutation = useMutation({
    mutationFn: jourFerieService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.JOURS_FERIES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Jour férié créé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création du jour férié',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<JourFerie> }) => 
      jourFerieService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.JOURS_FERIES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Jour férié modifié avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification du jour férié',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: jourFerieService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.JOURS_FERIES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Jour férié supprimé avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression du jour férié',
        life: 3000,
      }));
    },
  });

  const bulkImportMutation = useMutation({
    mutationFn: (data: BulkImportJoursFeriesRequest) => jourFerieService.bulkImport(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.JOURS_FERIES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: `${result.created} jours fériés importés avec succès`,
        life: 3000,
      }));
      if (result.errors.length > 0) {
        dispatch(setToastAction({
          severity: 'warning',
          summary: 'Attention',
          detail: `${result.errors.length} erreurs lors de l'import`,
          life: 5000,
        }));
      }
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'import des jours fériés',
        life: 3000,
      }));
    },
  });

  return {
    joursFeries: joursFeriesQuery.data?.results || [],
    totalCount: joursFeriesQuery.data?.count || 0,
    isLoading: joursFeriesQuery.isLoading,
    error: joursFeriesQuery.error,
    refetch: joursFeriesQuery.refetch,
    createJourFerie: createMutation.mutate,
    updateJourFerie: updateMutation.mutate,
    deleteJourFerie: deleteMutation.mutate,
    bulkImportJoursFeries: bulkImportMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isBulkImporting: bulkImportMutation.isPending,
  };
};

// ============================================================================
// Hook pour les Statistiques (Exigence 6)
// ============================================================================

export const useCongeStatistics = (filters?: {
  date_debut?: string;
  date_fin?: string;
  service_id?: number;
}) => {
  const globalStatsQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.STATISTICS, 'global', filters],
    queryFn: () => congeStatisticsService.getGlobalStats(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    statistics: globalStatsQuery.data,
    isLoading: globalStatsQuery.isLoading,
    error: globalStatsQuery.error,
    refetch: globalStatsQuery.refetch,
  };
};

export const useEmployeStatistics = (employeId: number, annee?: number) => {
  const employeStatsQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.STATISTICS, 'employe', employeId, annee],
    queryFn: () => congeStatisticsService.getEmployeStats(employeId, annee),
    enabled: !!employeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    statistics: employeStatsQuery.data,
    isLoading: employeStatsQuery.isLoading,
    error: employeStatsQuery.error,
    refetch: employeStatsQuery.refetch,
  };
};

export const useServiceStatistics = (serviceId: number, filters?: {
  date_debut?: string;
  date_fin?: string;
}) => {
  const serviceStatsQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.STATISTICS, 'service', serviceId, filters],
    queryFn: () => congeStatisticsService.getServiceStats(serviceId, filters),
    enabled: !!serviceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    statistics: serviceStatsQuery.data,
    isLoading: serviceStatsQuery.isLoading,
    error: serviceStatsQuery.error,
    refetch: serviceStatsQuery.refetch,
  };
};

// ============================================================================
// Hook pour l'Historique des Congés (Exigence 3.4)
// ============================================================================

export const useHistoriqueConges = (filters?: HistoriqueFilters) => {
  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'validateur,demande_conge',
  }), [filters]);

  const historiqueQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.HISTORIQUE_CONGES, apiFilters],
    queryFn: () => {
      if (apiFilters) {
        return historiqueCongeService.getWithFilters(apiFilters);
      }
      return historiqueCongeService.getAll();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    historique: historiqueQuery.data?.results || [],
    totalCount: historiqueQuery.data?.count || 0,
    isLoading: historiqueQuery.isLoading,
    error: historiqueQuery.error,
    refetch: historiqueQuery.refetch,
  };
};

export const useHistoriqueByDemande = (demandeId: number) => {
  const historiqueQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.HISTORIQUE_CONGES, 'demande', demandeId],
    queryFn: () => historiqueCongeService.getByDemande(demandeId),
    enabled: !!demandeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    historique: historiqueQuery.data?.results || [],
    isLoading: historiqueQuery.isLoading,
    error: historiqueQuery.error,
    refetch: historiqueQuery.refetch,
  };
};

// ============================================================================
// Hook pour les Délégations (Exigence 3.5)
// ============================================================================

export const useDelegations = (validateurId?: number) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const delegationsQuery = useQuery({
    queryKey: [...CONGE_QUERY_KEYS.DELEGATIONS, validateurId],
    queryFn: () => {
      if (validateurId) {
        return delegationService.getByValidateur(validateurId);
      }
      return delegationService.getAll();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: delegationService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DELEGATIONS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Délégation créée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création de la délégation',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Delegation> }) => 
      delegationService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DELEGATIONS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Délégation modifiée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification de la délégation',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: delegationService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONGE_QUERY_KEYS.DELEGATIONS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Délégation supprimée avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression de la délégation',
        life: 3000,
      }));
    },
  });

  return {
    delegations: delegationsQuery.data?.results || [],
    totalCount: delegationsQuery.data?.count || 0,
    isLoading: delegationsQuery.isLoading,
    error: delegationsQuery.error,
    refetch: delegationsQuery.refetch,
    createDelegation: createMutation.mutate,
    updateDelegation: updateMutation.mutate,
    deleteDelegation: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// ============================================================================
// Hook principal qui combine tous les hooks
// ============================================================================

export const useCongeApp = () => {
  const typesConges = useTypesConges();
  const demandesConges = useDemandesConges();
  const approveReject = useApproveRejectDemande();
  const soldesConges = useSoldesConges();
  const joursFeries = useJoursFeries();
  const statistics = useCongeStatistics();
  const delegations = useDelegations();

  return {
    // Types Congés
    ...typesConges,
    
    // Demandes Congés
    ...demandesConges,
    
    // Approve/Reject
    ...approveReject,
    
    // Soldes Congés
    ...soldesConges,
    
    // Jours Fériés
    ...joursFeries,
    
    // Statistics
    ...statistics,
    
    // Delegations
    ...delegations,
  };
};
