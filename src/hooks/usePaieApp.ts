/**
 * React Query hooks for Paie (Payroll) Management System
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useMemo } from 'react';
import { setToastAction } from '@/store/actions/appActions';
import {
  alertService,
  retenueService,
  periodeService,
  entreeService,
  payrollService,
  statisticsService,
} from '@/services/paieAppService';
import {
  Alert,
  AlertFilters,
  AlertCreate,
  AlertUpdate,
  RetenueEmploye,
  RetenueFilters,
  RetenueEmployeCreate,
  RetenueEmployeUpdate,
  PeriodePaie,
  PeriodeFilters,
  PeriodePaieCreate,
  EntreePaie,
  EntreeFilters,
  EntreePaieUpdate,
} from '@/types/paie_app';

// Query keys
export const PAIE_QUERY_KEYS = {
  ALERTS: ['paie-alerts'],
  RETENUES: ['paie-retenues'],
  PERIODES: ['paie-periodes'],
  ENTREES: ['paie-entrees'],
  STATISTICS: ['paie-statistics'],
} as const;

// Alerts Hook
export const useAlerts = (filters?: AlertFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const apiFilters = useMemo(() => filters, [filters]);

  const alertsQuery = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.ALERTS, apiFilters],
    queryFn: () => apiFilters ? alertService.getWithFilters(apiFilters) : alertService.getAll(),
    staleTime: 2 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: (data: AlertCreate) => alertService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Alerte créée', life: 3000 }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({ severity: 'error', summary: 'Erreur', detail: error.message, life: 3000 }));
    },
  });

  return {
    alerts: alertsQuery.data?.results || [],
    totalCount: alertsQuery.data?.count || 0,
    isLoading: alertsQuery.isLoading,
    createAlert: createMutation.mutate,
    isCreating: createMutation.isPending,
  };
};

// Retenues Hook
export const useRetenues = (filters?: RetenueFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const apiFilters = useMemo(() => filters, [filters]);

  const retenuesQuery = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.RETENUES, apiFilters],
    queryFn: () => apiFilters ? retenueService.getWithFilters(apiFilters) : retenueService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: (data: RetenueEmployeCreate) => retenueService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.RETENUES });
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Retenue créée', life: 3000 }));
    },
  });

  return {
    retenues: retenuesQuery.data?.results || [],
    totalCount: retenuesQuery.data?.count || 0,
    isLoading: retenuesQuery.isLoading,
    isFetching: retenuesQuery.isFetching,
    createRetenue: createMutation.mutate,
    isCreating: createMutation.isPending,
  };
};

// Periodes Hook
export const usePeriodes = (filters?: PeriodeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const apiFilters = useMemo(() => filters, [filters]);

  const periodesQuery = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.PERIODES, apiFilters],
    queryFn: () => apiFilters ? periodeService.getWithFilters(apiFilters) : periodeService.getAll(),
    staleTime: 3 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: (data: PeriodePaieCreate) => periodeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Période créée', life: 3000 }));
    },
  });

  const processMutation = useMutation({
    mutationFn: (id: number) => periodeService.processPeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Période traitée', life: 3000 }));
    },
  });

  return {
    periodes: periodesQuery.data?.results || [],
    totalCount: periodesQuery.data?.count || 0,
    isLoading: periodesQuery.isLoading,
    createPeriode: createMutation.mutate,
    processPeriode: processMutation.mutate,
    isCreating: createMutation.isPending,
    isProcessing: processMutation.isPending,
  };
};

// Entrees Hook
export const useEntrees = (filters?: EntreeFilters) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const apiFilters = useMemo(() => filters, [filters]);

  const entreesQuery = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.ENTREES, apiFilters],
    queryFn: () => apiFilters ? entreeService.getWithFilters(apiFilters) : entreeService.getAll(),
    staleTime: 3 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: EntreePaieUpdate }) => entreeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ENTREES });
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Entrée modifiée', life: 3000 }));
    },
  });

  return {
    entrees: entreesQuery.data?.results || [],
    totalCount: entreesQuery.data?.count || 0,
    isLoading: entreesQuery.isLoading,
    updateEntree: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
  };
};

// Exports Hook
export const usePayrollExports = () => {
  const dispatch = useDispatch();

  const exportExcelMutation = useMutation({
    mutationFn: (periodeId: number) => payrollService.exportExcel(periodeId),
    onSuccess: (blob, periodeId) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paie_${periodeId}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      dispatch(setToastAction({ severity: 'success', summary: 'Succès', detail: 'Export réussi', life: 3000 }));
    },
  });

  return {
    exportExcel: exportExcelMutation.mutate,
    isExportingExcel: exportExcelMutation.isPending,
  };
};

// Statistics Hook
export const usePaieStatistics = () => {
  const getDashboard = () => useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'dashboard'],
    queryFn: () => statisticsService.getDashboard(),
    staleTime: 2 * 60 * 1000,
  });

  return { getDashboard };
};

export default {
  useAlerts,
  useRetenues,
  usePeriodes,
  useEntrees,
  usePayrollExports,
  usePaieStatistics,
};
