import React, { useState, useEffect, useCallback } from 'react';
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
import { Contrat } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';
import { useContractNotifications } from '@/hooks/useContractNotifications';

interface ContractExpirationTrackerProps {
  contracts: Contrat[];
  onContractClick?: (contract: Contrat) => void;
  onNotificationSent?: (contractIds: number[]) => void;
  showNotifications?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number; // in minutes
}

interface ExpirationGroup {
  status: 'expired' | 'expiring_soon' | 'expiring_later';
  label: string;
  severity: 'danger' | 'warning' | 'info';
  contracts: Contrat[];
  daysThreshold?: number;
}

const ContractExpirationTracker: React.FC<ContractExpirationTrackerProps> = ({
  contracts,
  onContractClick,
  onNotificationSent,
  showNotifications = true,
  autoRefresh = false,
  refreshInterval = 30, // 30 minutes default
}) => {
  const [expirationGroups, setExpirationGroups] = useState<ExpirationGroup[]>([]);
  const [selectedContracts, setSelectedContracts] = useState<Contrat[]>([]);
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [notificationType, setNotificationType] = useState<'contract_expiry' | 'contract_expired' | 'contract_renewal'>('contract_expiry');
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [autoNotificationsEnabled, setAutoNotificationsEnabled] = useState(false);
  
  const {
    settings: notificationSettings,
    sendNotifications,
    createAlerts,
    updateSettings,
    isSendingNotifications,
    isUpdatingSettings,
  } = useContractNotifications();

  const categorizeContracts = useCallback(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    // Only consider temporary contracts with end dates
    const contractsWithEndDate = contracts.filter(contract => 
      contract.type_contrat === 'TEMPORARY' && contract.date_fin
    );

    const expired = contractsWithEndDate.filter(contract => 
      new Date(contract.date_fin!) < now
    );

    const expiringSoon = contractsWithEndDate.filter(contract => {
      const endDate = new Date(contract.date_fin!);
      return endDate >= now && endDate <= thirtyDaysFromNow;
    });

    const expiringLater = contractsWithEndDate.filter(contract => {
      const endDate = new Date(contract.date_fin!);
      return endDate > thirtyDaysFromNow && endDate <= ninetyDaysFromNow;
    });

    setExpirationGroups([
      {
        status: 'expired',
        label: 'Contrats expirés',
        severity: 'danger',
        contracts: expired,
      },
      {
        status: 'expiring_soon',
        label: 'Expirent dans 30 jours',
        severity: 'warning',
        contracts: expiringSoon,
        daysThreshold: 30,
      },
      {
        status: 'expiring_later',
        label: 'Expirent dans 90 jours',
        severity: 'info',
        contracts: expiringLater,
        daysThreshold: 90,
      },
    ]);
  }, [contracts]);

  useEffect(() => {
    categorizeContracts();
  }, [categorizeContracts]);

  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        categorizeContracts();
      }, refreshInterval * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval, categorizeContracts]);

  useEffect(() => {
    if (notificationSettings) {
      setAutoNotificationsEnabled(notificationSettings.enabled);
    }
  }, [notificationSettings]);

  const getDaysUntilExpiry = (endDate: string): number => {
    const now = new Date();
    const expiry = new Date(endDate);
    const diffTime = expiry.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatusSeverity = (endDate: string): 'danger' | 'warning' | 'info' => {
    const days = getDaysUntilExpiry(endDate);
    if (days < 0) return 'danger';
    if (days <= 30) return 'warning';
    return 'info';
  };

  const getExpiryStatusLabel = (endDate: string): string => {
    const days = getDaysUntilExpiry(endDate);
    if (days < 0) return `Expiré depuis ${Math.abs(days)} jour(s)`;
    if (days === 0) return 'Expire aujourd\'hui';
    if (days === 1) return 'Expire demain';
    return `Expire dans ${days} jour(s)`;
  };

  const handleSendNotifications = (contracts: Contrat[]) => {
    setSelectedContracts(contracts);
    setShowNotificationDialog(true);
    
    // Set default message based on contract status
    const expiredCount = contracts.filter(contract => 
      contract.date_fin && new Date(contract.date_fin) < new Date()
    ).length;
    
    if (expiredCount > 0) {
      setNotificationType('contract_expired');
      setNotificationMessage(`${expiredCount} contrat(s) ont expiré et nécessitent une attention immédiate.`);
    } else {
      setNotificationType('contract_expiry');
      setNotificationMessage(`${contracts.length} contrat(s) arrivent à expiration prochainement.`);
    }
  };

  const handleConfirmNotification = async () => {
    if (selectedContracts.length === 0) return;

    try {
      await sendNotifications({
        contractIds: selectedContracts.map(contract => contract.id),
        message: notificationMessage,
        recipients: selectedRecipients,
        type: notificationType,
      });

      // Create alerts for tracking
      await createAlerts(selectedContracts.map(contract => contract.id));

      if (onNotificationSent) {
        onNotificationSent(selectedContracts.map(contract => contract.id));
      }

      setShowNotificationDialog(false);
      setSelectedContracts([]);
      setNotificationMessage('');
      setSelectedRecipients([]);
    } catch (error) {
      console.error('Error sending contract notifications:', error);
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
      console.error('Error updating contract notification settings:', error);
    }
  };

  const contractTypeBodyTemplate = (rowData: Contrat) => {
    const typeLabels = {
      'PERMANENT': 'Permanent',
      'TEMPORARY': 'Temporaire',
      'INTERNSHIP': 'Stage',
      'CONSULTANT': 'Consultant'
    };
    
    return (
      <Tag 
        value={typeLabels[rowData.type_contrat]} 
        severity={rowData.type_contrat === 'TEMPORARY' ? 'warning' : 'info'} 
      />
    );
  };

  const employeeBodyTemplate = (rowData: Contrat) => {
    return `${rowData.employe?.nom || ''} ${rowData.employe?.prenom || ''}`.trim() || '-';
  };

  const salaryBodyTemplate = (rowData: Contrat) => {
    return `${rowData.salaire_base.toLocaleString()} ${rowData.devise}`;
  };

  const expiryBodyTemplate = (rowData: Contrat) => {
    if (!rowData.date_fin) return '-';
    
    return (
      <div className="space-y-1">
        <div>{formatDate(rowData.date_fin)}</div>
        <Tag 
          value={getExpiryStatusLabel(rowData.date_fin)}
          severity={getExpiryStatusSeverity(rowData.date_fin)}
          className="text-xs"
        />
      </div>
    );
  };

  const actionsBodyTemplate = (rowData: Contrat) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-eye"
          size="small"
          severity="info"
          tooltip="Voir le contrat"
          onClick={() => onContractClick?.(rowData)}
        />
      </div>
    );
  };

  const renderExpirationGroup = (group: ExpirationGroup) => {
    if (group.contracts.length === 0) return null;

    return (
      <Card 
        key={group.status}
        title={
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span>{group.label}</span>
              <Badge value={group.contracts.length} severity={group.severity} />
            </div>
            {showNotifications && group.contracts.length > 0 && (
              <Button
                label="Notifier"
                icon="pi pi-bell"
                size="small"
                severity={group.severity}
                outlined
                onClick={() => handleSendNotifications(group.contracts)}
              />
            )}
          </div>
        }
        className="mb-4"
      >
        <DataTable
          value={group.contracts}
          size="small"
          stripedRows
          emptyMessage="Aucun contrat dans cette catégorie"
        >
          <Column 
            field="employe" 
            header="Employé" 
            body={employeeBodyTemplate}
            sortable 
            className="font-medium"
          />
          <Column 
            field="type_contrat" 
            header="Type" 
            body={contractTypeBodyTemplate}
            sortable 
          />
          <Column 
            field="salaire_base" 
            header="Salaire" 
            body={salaryBodyTemplate}
            sortable 
          />
          <Column 
            field="date_debut" 
            header="Début" 
            body={(rowData) => formatDate(rowData.date_debut)}
            sortable 
          />
          <Column 
            field="date_fin" 
            header="Fin / Expiration" 
            body={expiryBodyTemplate}
            sortable 
          />
          <Column 
            header="Actions" 
            body={actionsBodyTemplate}
            style={{ width: '100px' }}
          />
        </DataTable>
      </Card>
    );
  };

  const totalExpiringContracts = expirationGroups.reduce(
    (total, group) => total + group.contracts.length, 
    0
  );

  return (
    <div className="space-y-4 mt-2">
      {/* Summary Card */}
      <Card title={
        <div className="flex justify-between items-center">
          <span>Suivi des Échéances de Contrats</span>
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
              tooltip="Paramètres de notification"
              onClick={() => setShowSettingsDialog(true)}
            />
          </div>
        </div>
      } className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {expirationGroups.map(group => (
            <div key={group.status} className="text-center">
              <div className={`text-2xl font-bold ${
                group.severity === 'danger' ? 'text-red-600' :
                group.severity === 'warning' ? 'text-orange-600' :
                'text-blue-600'
              }`}>
                {group.contracts.length}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">
                {group.label}
              </div>
            </div>
          ))}
        </div>
        
        {totalExpiringContracts > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
            <div className="flex items-center gap-2">
              <i className="pi pi-exclamation-triangle text-yellow-600"></i>
              <span className="text-sm text-yellow-800 dark:text-yellow-200">
                {totalExpiringContracts} contrat(s) nécessite(nt) votre attention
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
        header="Envoyer des Notifications de Contrat"
        style={{ width: '600px' }}
        modal
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Type de notification
            </label>
            <Dropdown
              value={notificationType}
              onChange={(e) => setNotificationType(e.value)}
              options={[
                { label: 'Contrat expirant', value: 'contract_expiry' },
                { label: 'Contrat expiré', value: 'contract_expired' },
                { label: 'Renouvellement requis', value: 'contract_renewal' },
              ]}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Message personnalisé
            </label>
            <InputTextarea
              value={notificationMessage}
              onChange={(e) => setNotificationMessage(e.target.value)}
              rows={4}
              className="w-full"
              placeholder="Saisissez votre message..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Destinataires (optionnel)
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
              placeholder="Sélectionner les destinataires"
              className="w-full"
              display="chip"
            />
            <small className="text-muted-foreground/90">
              Si aucun destinataire n'est sélectionné, les notifications seront envoyées selon la configuration par défaut.
            </small>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
            <p className="text-sm font-medium mb-2">Contrats concernés:</p>
            <ul className="text-sm space-y-1">
              {selectedContracts.map(contract => (
                <li key={contract.id} className="flex justify-between">
                  <span>{contract.employe?.nom} {contract.employe?.prenom}</span>
                  <span className="text-muted-foreground/90">
                    {contract.date_fin ? formatDate(contract.date_fin) : 'Permanent'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            label="Annuler"
            severity="secondary"
            onClick={() => setShowNotificationDialog(false)}
            disabled={isSendingNotifications}
          />
          <Button
            label="Envoyer"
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
        header="Paramètres de Notification des Contrats"
        style={{ width: '500px' }}
        modal
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">
              Notifications automatiques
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
            <p>Configuration recommandée:</p>
            <ul className="mt-2 space-y-1">
              <li>• Alertes: 30, 15, 7 jours avant expiration</li>
              <li>• Fréquence: Quotidienne pour les contrats critiques</li>
              <li>• Destinataires: RH + Managers directs</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            label="Annuler"
            severity="secondary"
            onClick={() => setShowSettingsDialog(false)}
            disabled={isUpdatingSettings}
          />
          <Button
            label="Sauvegarder"
            icon="pi pi-save"
            onClick={handleUpdateNotificationSettings}
            loading={isUpdatingSettings}
          />
        </div>
      </Dialog>

      {totalExpiringContracts === 0 && (
        <Card>
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-4">
              <i className="pi pi-check-circle text-2xl text-green-600 dark:text-green-300"></i>
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              Aucun contrat à expirer
            </p>
            <p className="text-muted-foreground/90 dark:text-gray-400 mt-1">
              Tous vos contrats temporaires sont à jour
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ContractExpirationTracker;