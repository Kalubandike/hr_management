import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { alertService } from '@/services/paieAppService';
import { Alert, ALERT_STATUS } from '@/types/paie_app';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';
import { formatDateWithTime } from '@/utils/formatters';
import { Can } from '@/components/PermissionGuard';

interface AlertDetailDialogProps {
  visible: boolean;
  alert: Alert | null;
  onHide: () => void;
}

const AlertDetailDialog: React.FC<AlertDetailDialogProps> = ({ visible, alert, onHide }) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  // Get severity badge color
  const getSeverityColor = (severity: string): 'info' | 'warning' | 'danger' | 'contrast' => {
    switch (severity) {
      case 'LOW': return 'info';
      case 'MEDIUM': return 'warning';
      case 'HIGH': return 'danger';
      case 'CRITICAL': return 'contrast';
      default: return 'info';
    }
  };

  // Get status badge color
  const getStatusColor = (status: string): 'success' | 'info' | 'warning' | 'secondary' => {
    switch (status) {
      case 'ACTIVE': return 'warning';
      case 'ACKNOWLEDGED': return 'info';
      case 'RESOLVED': return 'success';
      case 'DISMISSED': return 'secondary';
      default: return 'info';
    }
  };

  // Format severity label
  const formatSeverity = (severity: string): string => {
    const labels: Record<string, string> = {
      LOW: 'Faible',
      MEDIUM: 'Moyenne',
      HIGH: 'Élevée',
      CRITICAL: 'Critique',
    };
    return labels[severity] || severity;
  };

  // Format status label
  const formatStatus = (status: string): string => {
    const labels: Record<string, string> = {
      ACTIVE: 'Active',
      ACKNOWLEDGED: 'Prise en compte',
      RESOLVED: 'Résolue',
      DISMISSED: 'Ignorée',
    };
    return labels[status] || status;
  };

  // Mark as acknowledged mutation
  const acknowledgeMutation = useMutation({
    mutationFn: (id: number) => alertService.update(id, { status: ALERT_STATUS.ACKNOWLEDGED }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Alerte marquée comme prise en compte',
        life: 3000,
      }));
      onHide();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la mise à jour',
        life: 3000,
      }));
    },
  });

  // Resolve mutation
  const resolveMutation = useMutation({
    mutationFn: (id: number) => alertService.update(id, { status: ALERT_STATUS.RESOLVED }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Alerte résolue',
        life: 3000,
      }));
      onHide();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la résolution',
        life: 3000,
      }));
    },
  });

  // Send notification mutation
  const sendNotificationMutation = useMutation({
    mutationFn: (id: number) => alertService.sendNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Notification envoyée',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'envoi de la notification',
        life: 3000,
      }));
    },
  });

  // Handlers
  const handleAcknowledge = () => {
    if (alert) {
      acknowledgeMutation.mutate(alert.id);
    }
  };

  const handleResolve = () => {
    if (alert) {
      resolveMutation.mutate(alert.id);
    }
  };

  const handleSendNotification = () => {
    if (alert) {
      sendNotificationMutation.mutate(alert.id);
    }
  };

  const dialogFooter = (
    <div className="flex justify-between items-center">
      <div className="flex gap-2">
        <Can resource="alert" action="update">
          {alert?.status === ALERT_STATUS.ACTIVE && (
            <Button
              label="Marquer comme lue"
              icon="pi pi-eye"
              severity="info"
              onClick={handleAcknowledge}
              loading={acknowledgeMutation.isPending}
            />
          )}
          {alert?.status !== ALERT_STATUS.RESOLVED && (
            <Button
              label="Résoudre"
              icon="pi pi-check"
              severity="success"
              onClick={handleResolve}
              loading={resolveMutation.isPending}
            />
          )}
          {!alert?.email_sent && (
            <Button
              label="Envoyer notification"
              icon="pi pi-send"
              severity="warning"
              onClick={handleSendNotification}
              loading={sendNotificationMutation.isPending}
            />
          )}
        </Can>
      </div>
      <Button
        label="Fermer"
        icon="pi pi-times"
        severity="secondary"
        outlined
        onClick={onHide}
      />
    </div>
  );

  if (!alert) return null;

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header="Détails de l'alerte"
      style={{ width: '700px' }}
      footer={dialogFooter}
      modal
    >
      <div className="space-y-4">
        {/* Basic Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Date de création</label>
            <p className="mt-1">{formatDateWithTime(alert.created_at)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Dernière mise à jour</label>
            <p className="mt-1">{formatDateWithTime(alert.updated_at)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Sévérité</label>
            <p className="mt-1">
              <Tag
                value={formatSeverity(alert.severity)}
                severity={getSeverityColor(alert.severity)}
              />
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Statut</label>
            <p className="mt-1">
              <Tag
                value={formatStatus(alert.status)}
                severity={getStatusColor(alert.status)}
              />
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Type</label>
            <p className="mt-1">{alert.alert_type}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Notification email</label>
            <p className="mt-1">
              {alert.email_sent ? (
                <span className="text-green-600">
                  <i className="pi pi-check-circle mr-1"></i>
                  Envoyée {alert.email_sent_at && `le ${formatDateWithTime(alert.email_sent_at)}`}
                </span>
              ) : (
                <span className="text-muted-foreground">Non envoyée</span>
              )}
            </p>
          </div>
        </div>

        {/* Title and Message */}
        <div>
          <label className="text-sm font-medium text-muted-foreground">Titre</label>
          <p className="mt-1 font-semibold">{alert.title}</p>
        </div>

        <div>
          <label className="text-sm font-medium text-muted-foreground">Message</label>
          <p className="mt-1 whitespace-pre-wrap">{alert.message}</p>
        </div>

        {/* Related Information */}
        {(alert.employe_id || alert.periode_paie_id) && (
          <div className="grid grid-cols-2 gap-4">
            {alert.employe_id && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Employé concerné</label>
                <p className="mt-1">
                  {alert.employe ? (
                    <span>
                      {alert.employe.nom} {alert.employe.prenom}
                      <br />
                      <small className="text-muted-foreground">ID: {alert.employe_id}</small>
                    </span>
                  ) : (
                    <span>ID: {alert.employe_id}</span>
                  )}
                </p>
              </div>
            )}
            {alert.periode_paie_id && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Période concernée</label>
                <p className="mt-1">
                  {alert.periode_paie ? (
                    <span>
                      {alert.periode_paie.mois}/{alert.periode_paie.annee}
                      <br />
                      <small className="text-muted-foreground">ID: {alert.periode_paie_id}</small>
                    </span>
                  ) : (
                    <span>ID: {alert.periode_paie_id}</span>
                  )}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Details (JSON) */}
        {alert.details && Object.keys(alert.details).length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground">Détails additionnels</label>
            <pre className="mt-1 p-3 bg-muted rounded text-sm overflow-auto max-h-40">
              {JSON.stringify(alert.details, null, 2)}
            </pre>
          </div>
        )}

        {/* History */}
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold mb-3">Historique</h3>
          <div className="space-y-3">
            {/* Created */}
            <div className="flex items-start gap-3">
              <i className="pi pi-plus-circle text-blue-500 mt-1"></i>
              <div>
                <p className="text-sm">
                  <span className="font-medium">Créée</span>
                  {alert.created_by && (
                    <span className="text-muted-foreground">
                      {' '}par {alert.created_by.nom} {alert.created_by.prenom}
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateWithTime(alert.created_at)}</p>
              </div>
            </div>

            {/* Acknowledged */}
            {alert.acknowledged_at && (
              <div className="flex items-start gap-3">
                <i className="pi pi-eye text-info-500 mt-1"></i>
                <div>
                  <p className="text-sm">
                    <span className="font-medium">Prise en compte</span>
                    {alert.acknowledged_by && (
                      <span className="text-muted-foreground">
                        {' '}par {alert.acknowledged_by.nom} {alert.acknowledged_by.prenom}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDateWithTime(alert.acknowledged_at)}</p>
                </div>
              </div>
            )}

            {/* Resolved */}
            {alert.resolved_at && (
              <div className="flex items-start gap-3">
                <i className="pi pi-check-circle text-green-500 mt-1"></i>
                <div>
                  <p className="text-sm">
                    <span className="font-medium">Résolue</span>
                    {alert.resolved_by && (
                      <span className="text-muted-foreground">
                        {' '}par {alert.resolved_by.nom} {alert.resolved_by.prenom}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDateWithTime(alert.resolved_at)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default AlertDetailDialog;
