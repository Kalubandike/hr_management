import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Badge } from 'primereact/badge';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { useTranslation } from 'react-i18next';
import { Document } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';
import { useNotifications } from '@/hooks/useNotifications';

interface ExpirationTrackerProps {
  documents: Document[];
  onDocumentClick?: (document: Document) => void;
  onNotificationSent?: (documentIds: number[]) => void;
  showNotifications?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number; // in minutes
}

interface ExpirationGroup {
  status: 'expired' | 'expiring_soon' | 'expiring_later';
  label: string;
  severity: 'danger' | 'warning' | 'info';
  documents: Document[];
  daysThreshold?: number;
}

const ExpirationTracker: React.FC<ExpirationTrackerProps> = ({
  documents,
  onDocumentClick,
  onNotificationSent,
  showNotifications = true,
  autoRefresh = false,
  refreshInterval = 30, // 30 minutes default
}) => {
  const { t } = useTranslation();
  const [expirationGroups, setExpirationGroups] = useState<ExpirationGroup[]>([]);
  const [selectedDocuments, setSelectedDocuments] = useState<Document[]>([]);
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [notificationType, setNotificationType] = useState<'document_expiry' | 'document_expired' | 'document_renewal'>('document_expiry');
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [autoNotificationsEnabled, setAutoNotificationsEnabled] = useState(false);
  
  const {
    alerts,
    expiringDocuments,
    settings: notificationSettings,
    sendNotifications,
    createAlerts,
    acknowledgeAlert,
    updateSettings,
    scheduleNotifications,
    isSendingNotifications,
    isCreatingAlerts,
    isUpdatingSettings,
  } = useNotifications();

  useEffect(() => {
    categorizeDocuments();
  }, [documents]);

  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        categorizeDocuments();
      }, refreshInterval * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  useEffect(() => {
    if (notificationSettings) {
      setAutoNotificationsEnabled(notificationSettings.enabled);
    }
  }, [notificationSettings]);

  const categorizeDocuments = () => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const documentsWithExpiry = documents.filter(doc => doc.expiry_date);

    const expired = documentsWithExpiry.filter(doc => 
      new Date(doc.expiry_date!) < now
    );

    const expiringSoon = documentsWithExpiry.filter(doc => {
      const expiryDate = new Date(doc.expiry_date!);
      return expiryDate >= now && expiryDate <= thirtyDaysFromNow;
    });

    const expiringLater = documentsWithExpiry.filter(doc => {
      const expiryDate = new Date(doc.expiry_date!);
      return expiryDate > thirtyDaysFromNow && expiryDate <= ninetyDaysFromNow;
    });

    setExpirationGroups([
      {
        status: 'expired',
        label: t('documents.expiration.expired_documents'),
        severity: 'danger',
        documents: expired,
      },
      {
        status: 'expiring_soon',
        label: t('documents.expiration.expiring_30_days'),
        severity: 'warning',
        documents: expiringSoon,
        daysThreshold: 30,
      },
      {
        status: 'expiring_later',
        label: t('documents.expiration.expiring_90_days'),
        severity: 'info',
        documents: expiringLater,
        daysThreshold: 90,
      },
    ]);
  };

  const getDaysUntilExpiry = (expiryDate: string): number => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatusSeverity = (expiryDate: string): 'danger' | 'warning' | 'info' => {
    const days = getDaysUntilExpiry(expiryDate);
    if (days < 0) return 'danger';
    if (days <= 30) return 'warning';
    return 'info';
  };

  const getExpiryStatusLabel = (expiryDate: string): string => {
    const days = getDaysUntilExpiry(expiryDate);
    if (days < 0) return t('documents.expiration.expired_since', { days: Math.abs(days) });
    if (days === 0) return t('documents.expiration.expires_today');
    if (days === 1) return t('documents.expiration.expires_tomorrow');
    return t('documents.expiration.expires_in', { days });
  };

  const handleSendNotifications = (documents: Document[]) => {
    setSelectedDocuments(documents);
    setShowNotificationDialog(true);
    
    // Set default message based on document status
    const expiredCount = documents.filter(doc => 
      doc.expiry_date && new Date(doc.expiry_date) < new Date()
    ).length;
    
    if (expiredCount > 0) {
      setNotificationType('document_expired');
      setNotificationMessage(t('documents.expiration.documents_expired_message', { count: expiredCount }));
    } else {
      setNotificationType('document_expiry');
      setNotificationMessage(t('documents.expiration.documents_expiring_message', { count: documents.length }));
    }
  };

  const handleConfirmNotification = async () => {
    if (selectedDocuments.length === 0) return;

    try {
      await sendNotifications({
        documentIds: selectedDocuments.map(doc => doc.id),
        message: notificationMessage,
        recipients: selectedRecipients,
        type: notificationType,
      });

      // Create alerts for tracking
      await createAlerts(selectedDocuments.map(doc => doc.id));

      if (onNotificationSent) {
        onNotificationSent(selectedDocuments.map(doc => doc.id));
      }

      setShowNotificationDialog(false);
      setSelectedDocuments([]);
      setNotificationMessage('');
      setSelectedRecipients([]);
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  };

  const handleAcknowledgeAlert = async (alertId: number) => {
    try {
      await acknowledgeAlert(alertId);
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const handleUpdateNotificationSettings = async () => {
    if (!notificationSettings) return;

    try {
      await updateSettings({
        ...notificationSettings,
        enabled: autoNotificationsEnabled,
      });
      setShowSettingsDialog(false);
    } catch (error) {
      console.error('Error updating notification settings:', error);
    }
  };

  const documentTypeBodyTemplate = (rowData: Document) => {
    return (
      <Tag value={rowData.document_type} severity="info" />
    );
  };

  const employeeBodyTemplate = (rowData: Document) => {
    return `${rowData.employe?.nom || ''} ${rowData.employe?.prenom || ''}`.trim() || '-';
  };

  const expiryBodyTemplate = (rowData: Document) => {
    if (!rowData.expiry_date) return '-';
    
    return (
      <div className="space-y-1">
        <div>{formatDate(rowData.expiry_date)}</div>
        <Tag 
          value={getExpiryStatusLabel(rowData.expiry_date)}
          severity={getExpiryStatusSeverity(rowData.expiry_date)}
          className="text-xs"
        />
      </div>
    );
  };

  const actionsBodyTemplate = (rowData: Document) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-eye"
          size="small"
          severity="info"
          tooltip={t('documents.expiration.view_document')}
          onClick={() => onDocumentClick?.(rowData)}
        />
      </div>
    );
  };

  const renderExpirationGroup = (group: ExpirationGroup) => {
    if (group.documents.length === 0) return null;

    return (
      <Card 
        key={group.status}
        title={
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span>{group.label}</span>
              <Badge value={group.documents.length} severity={group.severity} />
            </div>
            {showNotifications && group.documents.length > 0 && (
              <Button
                label={t('documents.expiration.notify')}
                icon="pi pi-bell"
                size="small"
                severity={group.severity}
                outlined
                onClick={() => handleSendNotifications(group.documents)}
              />
            )}
          </div>
        }
        className="mb-4"
      >
        <DataTable
          value={group.documents}
          size="small"
          stripedRows
          emptyMessage={t('documents.expiration.no_documents_category')}
        >
          <Column 
            field="titre" 
            header={t('documents.expiration.title_column')} 
            sortable 
            className="font-medium"
          />
          <Column 
            field="document_type" 
            header={t('documents.expiration.type_column')} 
            body={documentTypeBodyTemplate}
            sortable 
          />
          <Column 
            field="employe" 
            header={t('documents.expiration.employee_column')} 
            body={employeeBodyTemplate}
            sortable 
          />
          <Column 
            field="expiry_date" 
            header={t('documents.expiration.expiration_column')} 
            body={expiryBodyTemplate}
            sortable 
          />
          <Column 
            header={t('documents.expiration.actions_column')} 
            body={actionsBodyTemplate}
            style={{ width: '100px' }}
          />
        </DataTable>
      </Card>
    );
  };

  const totalExpiringDocuments = expirationGroups.reduce(
    (total, group) => total + group.documents.length, 
    0
  );

  return (
    <div className="space-y-4 mt-2">
      {/* Summary Card */}
      <Card title={
        <div className="flex justify-between items-center">
          <span>{t('documents.expiration.tracking_title')}</span>
          <div className="flex gap-2">
            {autoRefresh && (
              <Tag 
                value={`Auto-refresh: ${refreshInterval}min`} 
                severity="info" 
                className="text-xs"
              />
            )}
            <Button
              icon="pi pi-cog"
              size="small"
              severity="secondary"
              outlined
              tooltip={t('documents.expiration.notification_settings')}
              onClick={() => setShowSettingsDialog(true)}
            />
          </div>
        </div>
      } className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {expirationGroups.map(group => (
            <div key={group.status} className="text-center">
              <div className={`text-2xl font-bold ${
                group.severity === 'danger' ? 'text-red-600' :
                group.severity === 'warning' ? 'text-orange-600' :
                'text-blue-600'
              }`}>
                {group.documents.length}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">
                {group.label}
              </div>
            </div>
          ))}
        </div>
        
        {totalExpiringDocuments > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
            <div className="flex items-center gap-2">
              <i className="pi pi-exclamation-triangle text-yellow-600"></i>
              <span className="text-sm text-yellow-800 dark:text-yellow-200">
                {t('documents.expiration.documents_need_attention', { count: totalExpiringDocuments })}
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Expiration Groups */}
      {expirationGroups.map(renderExpirationGroup)}

      {/* Notification Dialog */}
      <Dialog
        visible={showNotificationDialog}
        onHide={() => setShowNotificationDialog(false)}
        header={t('documents.expiration.send_notifications')}
        style={{ width: '600px' }}
        modal
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              {t('documents.expiration.notification_type')}
            </label>
            <Dropdown
              value={notificationType}
              onChange={(e) => setNotificationType(e.value)}
              options={[
                { label: 'Document expirant', value: 'document_expiry' },
                { label: 'Document expiré', value: 'document_expired' },
                { label: 'Renouvellement requis', value: 'document_renewal' },
              ]}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {t('documents.expiration.custom_message')}
            </label>
            <InputTextarea
              value={notificationMessage}
              onChange={(e) => setNotificationMessage(e.target.value)}
              rows={4}
              className="w-full"
              placeholder={t('documents.expiration.enter_message')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {t('documents.expiration.recipients_optional')}
            </label>
            <MultiSelect
              value={selectedRecipients}
              onChange={(e) => setSelectedRecipients(e.value)}
              options={[
                { label: 'Responsables RH', value: 'hr_managers' },
                { label: 'Managers directs', value: 'direct_managers' },
                { label: 'Employés concernés', value: 'employees' },
                { label: 'Administrateurs', value: 'admins' },
              ]}
              placeholder={t('documents.expiration.select_recipients')}
              className="w-full"
              display="chip"
            />
            <small className="text-muted-foreground/90">
              Si aucun destinataire n'est sélectionné, les notifications seront envoyées selon la configuration par défaut.
            </small>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
            <p className="text-sm font-medium mb-2">{t('documents.expiration.documents_concerned')}</p>
            <ul className="text-sm space-y-1">
              {selectedDocuments.map(doc => (
                <li key={doc.id} className="flex justify-between">
                  <span>{doc.titre}</span>
                  <span className="text-muted-foreground/90">
                    {doc.employe?.nom} {doc.employe?.prenom}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            label={t('documents.expiration.cancel')}
            severity="secondary"
            onClick={() => setShowNotificationDialog(false)}
            disabled={isSendingNotifications}
          />
          <Button
            label={t('documents.expiration.send')}
            icon="pi pi-send"
            onClick={handleConfirmNotification}
            loading={isSendingNotifications}
          />
        </div>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog
        visible={showSettingsDialog}
        onHide={() => setShowSettingsDialog(false)}
        header={t('documents.expiration.notification_settings')}
        style={{ width: '500px' }}
        modal
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">
              {t('documents.expiration.auto_notifications')}
            </label>
            <InputSwitch
              checked={autoNotificationsEnabled}
              onChange={(e) => setAutoNotificationsEnabled(e.value)}
            />
          </div>

          {autoNotificationsEnabled && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Les notifications automatiques seront envoyées selon la configuration définie dans les paramètres système.
              </p>
            </div>
          )}

          <div className="text-sm text-muted-foreground dark:text-gray-400">
            <p>{t('documents.expiration.current_config')}</p>
            {notificationSettings && (
              <ul className="mt-2 space-y-1">
                <li>• {t('documents.expiration.status')}: {notificationSettings.enabled ? t('documents.expiration.enabled') : t('documents.expiration.disabled')}</li>
                <li>• {t('documents.expiration.frequency')}: {notificationSettings.frequency === 'daily' ? t('documents.expiration.daily') : t('documents.expiration.weekly')}</li>
                <li>• {t('documents.expiration.alerts')}: {notificationSettings.days_before_expiry?.join(', ')} {t('documents.expiration.days_before_expiry')}</li>
              </ul>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            label={t('documents.expiration.cancel')}
            severity="secondary"
            onClick={() => setShowSettingsDialog(false)}
            disabled={isUpdatingSettings}
          />
          <Button
            label={t('documents.expiration.save')}
            icon="pi pi-save"
            onClick={handleUpdateNotificationSettings}
            loading={isUpdatingSettings}
          />
        </div>
      </Dialog>

      {totalExpiringDocuments === 0 && (
        <Card>
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-4">
              <i className="pi pi-check-circle text-2xl text-green-600 dark:text-green-300"></i>
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              {t('documents.expiration.no_expiring_documents')}
            </p>
            <p className="text-muted-foreground/90 dark:text-gray-400 mt-1">
              {t('documents.expiration.all_documents_current')}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ExpirationTracker;