import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import notificationService, { 
  NotificationRequest, 
  ExpirationAlert 
} from '@/services/notificationService';

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Get expiration alerts
  const alertsQuery = useQuery({
    queryKey: ['expiration-alerts'],
    queryFn: () => notificationService.getExpirationAlerts(false), // Only unacknowledged
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get all alerts (acknowledged and unacknowledged)
  const allAlertsQuery = useQuery({
    queryKey: ['expiration-alerts', 'all'],
    queryFn: () => notificationService.getExpirationAlerts(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get expiring documents
  const expiringDocumentsQuery = useQuery({
    queryKey: ['expiring-documents'],
    queryFn: () => notificationService.getExpiringDocuments(30),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Get notification settings
  const settingsQuery = useQuery({
    queryKey: ['notification-settings'],
    queryFn: () => notificationService.getNotificationSettings(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });

  // Send expiration notifications
  const sendNotificationsMutation = useMutation({
    mutationFn: (request: NotificationRequest) => 
      notificationService.sendExpirationNotifications(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Notifications envoyées',
        detail: `${data.document_count} notification(s) envoyée(s) avec succès`,
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'envoi des notifications',
        life: 3000,
      }));
    },
  });

  // Acknowledge alert
  const acknowledgeAlertMutation = useMutation({
    mutationFn: (alertId: number) => notificationService.acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Alerte acquittée',
        detail: 'L\'alerte a été marquée comme lue',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'acquittement de l\'alerte',
        life: 3000,
      }));
    },
  });

  // Create expiration alerts
  const createAlertsMutation = useMutation({
    mutationFn: (documentIds: number[]) => 
      notificationService.createExpirationAlerts(documentIds),
    onSuccess: (alerts) => {
      queryClient.invalidateQueries({ queryKey: ['expiration-alerts'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Alertes créées',
        detail: `${alerts.length} alerte(s) créée(s) avec succès`,
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création des alertes',
        life: 3000,
      }));
    },
  });

  // Update notification settings
  const updateSettingsMutation = useMutation({
    mutationFn: (settings: {
      enabled: boolean;
      days_before_expiry: number[];
      recipients: string[];
      frequency: 'daily' | 'weekly';
    }) => notificationService.updateNotificationSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Paramètres mis à jour',
        detail: 'Les paramètres de notification ont été sauvegardés',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la mise à jour des paramètres',
        life: 3000,
      }));
    },
  });

  // Schedule notifications
  const scheduleNotificationsMutation = useMutation({
    mutationFn: (config: {
      enabled: boolean;
      days_before_expiry: number[];
      recipients: string[];
      frequency: 'daily' | 'weekly';
    }) => notificationService.scheduleNotifications(config),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Notifications programmées',
        detail: 'Les notifications automatiques ont été configurées',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la programmation des notifications',
        life: 3000,
      }));
    },
  });

  return {
    // Data
    alerts: alertsQuery.data || [],
    allAlerts: allAlertsQuery.data || [],
    expiringDocuments: expiringDocumentsQuery.data || [],
    settings: settingsQuery.data,
    
    // Loading states
    isLoadingAlerts: alertsQuery.isLoading,
    isLoadingExpiringDocuments: expiringDocumentsQuery.isLoading,
    isLoadingSettings: settingsQuery.isLoading,
    
    // Error states
    alertsError: alertsQuery.error,
    expiringDocumentsError: expiringDocumentsQuery.error,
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
    refetchExpiringDocuments: expiringDocumentsQuery.refetch,
    refetchSettings: settingsQuery.refetch,
  };
};

export default useNotifications;