import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import contractNotificationService, { 
  ContractNotificationRequest, 
  ContractExpirationAlert 
} from '@/services/contractNotificationService';

export const useContractNotifications = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Get contract expiration alerts
  const alertsQuery = useQuery({
    queryKey: ['contract-expiration-alerts'],
    queryFn: () => contractNotificationService.getExpirationAlerts(false), // Only unacknowledged
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get all contract alerts (acknowledged and unacknowledged)
  const allAlertsQuery = useQuery({
    queryKey: ['contract-expiration-alerts', 'all'],
    queryFn: () => contractNotificationService.getExpirationAlerts(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get expiring contracts
  const expiringContractsQuery = useQuery({
    queryKey: ['expiring-contracts'],
    queryFn: () => contractNotificationService.getExpiringContracts(30),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Get contract notification settings
  const settingsQuery = useQuery({
    queryKey: ['contract-notification-settings'],
    queryFn: () => contractNotificationService.getNotificationSettings(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });

  // Send contract expiration notifications
  const sendNotificationsMutation = useMutation({
    mutationFn: (request: ContractNotificationRequest) => 
      contractNotificationService.sendExpirationNotifications(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contract-expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Notifications de contrat envoyées',
        detail: `${data.contract_count} notification(s) de contrat envoyée(s) avec succès`,
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'envoi des notifications de contrat',
        life: 3000,
      }));
    },
  });

  // Acknowledge contract alert
  const acknowledgeAlertMutation = useMutation({
    mutationFn: (alertId: number) => contractNotificationService.acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract-expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Alerte de contrat acquittée',
        detail: 'L\'alerte de contrat a été marquée comme lue',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'acquittement de l\'alerte de contrat',
        life: 3000,
      }));
    },
  });

  // Create contract expiration alerts
  const createAlertsMutation = useMutation({
    mutationFn: (contractIds: number[]) => 
      contractNotificationService.createExpirationAlerts(contractIds),
    onSuccess: (alerts) => {
      queryClient.invalidateQueries({ queryKey: ['contract-expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Alertes de contrat créées',
        detail: `${alerts.length} alerte(s) de contrat créée(s) avec succès`,
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création des alertes de contrat',
        life: 3000,
      }));
    },
  });

  // Update contract notification settings
  const updateSettingsMutation = useMutation({
    mutationFn: (settings: {
      enabled: boolean;
      days_before_expiry: number[];
      recipients: string[];
      frequency: 'daily' | 'weekly';
    }) => contractNotificationService.updateNotificationSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract-notification-settings'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Paramètres de contrat mis à jour',
        detail: 'Les paramètres de notification de contrat ont été sauvegardés',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la mise à jour des paramètres de contrat',
        life: 3000,
      }));
    },
  });

  // Schedule contract notifications
  const scheduleNotificationsMutation = useMutation({
    mutationFn: (config: {
      enabled: boolean;
      days_before_expiry: number[];
      recipients: string[];
      frequency: 'daily' | 'weekly';
    }) => contractNotificationService.scheduleNotifications(config),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Notifications de contrat programmées',
        detail: 'Les notifications automatiques de contrat ont été configurées',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la programmation des notifications de contrat',
        life: 3000,
      }));
    },
  });

  return {
    // Data
    alerts: alertsQuery.data || [],
    allAlerts: allAlertsQuery.data || [],
    expiringContracts: expiringContractsQuery.data || [],
    settings: settingsQuery.data,
    
    // Loading states
    isLoadingAlerts: alertsQuery.isLoading,
    isLoadingExpiringContracts: expiringContractsQuery.isLoading,
    isLoadingSettings: settingsQuery.isLoading,
    
    // Error states
    alertsError: alertsQuery.error,
    expiringContractsError: expiringContractsQuery.error,
    settingsError: settingsQuery.error,
    
    // Mutations
    sendNotifications: sendNotificationsMutation.mutate,
    acknowledgeAlert: acknowledgeAlertMutation.mutate,
    createAlerts: createAlertsMutation.mutate,
    updateSettings: updateSettingsMutation.mutate,
    scheduleNotifications: scheduleNotificationsMutation.mutate,
    
    // Mutation states
    isSendingNotifications: sendNotificationsMutation.isPending,
    isAcknowledgingAlert: acknowledgeAlertMutation.isPending,
    isCreatingAlerts: createAlertsMutation.isPending,
    isUpdatingSettings: updateSettingsMutation.isPending,
    isSchedulingNotifications: scheduleNotificationsMutation.isPending,
    
    // Refetch functions
    refetchAlerts: alertsQuery.refetch,
    refetchExpiringContracts: expiringContractsQuery.refetch,
    refetchSettings: settingsQuery.refetch,
  };
};

export default useContractNotifications;