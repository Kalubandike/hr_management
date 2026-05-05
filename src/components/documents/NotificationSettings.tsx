import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputSwitch } from 'primereact/inputswitch';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationSettingsProps {
  visible: boolean;
  onHide: () => void;
}

interface NotificationConfig {
  enabled: boolean;
  days_before_expiry: number[];
  recipients: string[];
  frequency: 'daily' | 'weekly';
  auto_create_alerts: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  visible,
  onHide,
}) => {
  const { t } = useTranslation();
  const {
    settings,
    updateSettings,
    scheduleNotifications,
    isUpdatingSettings,
    isSchedulingNotifications,
  } = useNotifications();

  const [config, setConfig] = useState<NotificationConfig>({
    enabled: false,
    days_before_expiry: [30, 15, 7, 1],
    recipients: [],
    frequency: 'daily',
    auto_create_alerts: true,
    email_enabled: true,
    sms_enabled: false,
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (settings) {
      setConfig({
        enabled: settings.enabled || false,
        days_before_expiry: settings.days_before_expiry || [30, 15, 7, 1],
        recipients: settings.recipients || [],
        frequency: settings.frequency || 'daily',
        auto_create_alerts: settings.auto_create_alerts || true,
        email_enabled: settings.email_enabled || true,
        sms_enabled: settings.sms_enabled || false,
      });
    }
  }, [settings]);

  const handleConfigChange = (field: keyof NotificationConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await updateSettings(config);
      
      if (config.enabled) {
        await scheduleNotifications(config);
      }
      
      setHasChanges(false);
      onHide();
    } catch (error) {
      console.error('Error saving notification settings:', error);
    }
  };

  const handleCancel = () => {
    if (settings) {
      setConfig({
        enabled: settings.enabled || false,
        days_before_expiry: settings.days_before_expiry || [30, 15, 7, 1],
        recipients: settings.recipients || [],
        frequency: settings.frequency || 'daily',
        auto_create_alerts: settings.auto_create_alerts || true,
        email_enabled: settings.email_enabled || true,
        sms_enabled: settings.sms_enabled || false,
      });
    }
    setHasChanges(false);
    onHide();
  };

  const frequencyOptions = [
    { label: 'Quotidienne', value: 'daily' },
    { label: 'Hebdomadaire', value: 'weekly' },
  ];

  const recipientOptions = [
    { label: 'Responsables RH', value: 'hr_managers' },
    { label: 'Managers directs', value: 'direct_managers' },
    { label: 'Employés concernés', value: 'employees' },
    { label: 'Administrateurs système', value: 'system_admins' },
    { label: 'Responsables de service', value: 'department_heads' },
  ];

  const daysOptions = [
    { label: '1 jour', value: 1 },
    { label: '3 jours', value: 3 },
    { label: '7 jours', value: 7 },
    { label: '15 jours', value: 15 },
    { label: '30 jours', value: 30 },
    { label: '60 jours', value: 60 },
    { label: '90 jours', value: 90 },
  ];

  return (
    <Dialog
      visible={visible}
      onHide={handleCancel}
      header="Paramètres de Notification"
      style={{ width: '700px' }}
      modal
      closable={!isUpdatingSettings && !isSchedulingNotifications}
    >
      <div className="space-y-4">
        {/* Activation générale */}
        <Card title="Configuration Générale" className="shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">
                  Notifications automatiques
                </label>
                <p className="text-xs text-muted-foreground/90 mt-1">
                  Activer l'envoi automatique de notifications d'expiration
                </p>
              </div>
              <InputSwitch
                checked={config.enabled}
                onChange={(e) => handleConfigChange('enabled', e.value)}
                disabled={isUpdatingSettings}
              />
            </div>

            {config.enabled && (
              <>
                <Divider />
                
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Fréquence d'envoi
                  </label>
                  <Dropdown
                    value={config.frequency}
                    onChange={(e) => handleConfigChange('frequency', e.value)}
                    options={frequencyOptions}
                    className="w-full"
                    disabled={isUpdatingSettings}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">
                      Création automatique d'alertes
                    </label>
                    <p className="text-xs text-muted-foreground/90 mt-1">
                      Créer automatiquement des alertes pour les documents expirants
                    </p>
                  </div>
                  <InputSwitch
                    checked={config.auto_create_alerts}
                    onChange={(e) => handleConfigChange('auto_create_alerts', e.value)}
                    disabled={isUpdatingSettings}
                  />
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Canaux de notification */}
        {config.enabled && (
          <Card title="Canaux de Notification" className="shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">
                    Notifications par email
                  </label>
                  <p className="text-xs text-muted-foreground/90 mt-1">
                    Envoyer les notifications par email
                  </p>
                </div>
                <InputSwitch
                  checked={config.email_enabled}
                  onChange={(e) => handleConfigChange('email_enabled', e.value)}
                  disabled={isUpdatingSettings}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">
                    Notifications par SMS
                  </label>
                  <p className="text-xs text-muted-foreground/90 mt-1">
                    Envoyer les notifications par SMS (si configuré)
                  </p>
                </div>
                <InputSwitch
                  checked={config.sms_enabled}
                  onChange={(e) => handleConfigChange('sms_enabled', e.value)}
                  disabled={isUpdatingSettings}
                />
              </div>
            </div>
          </Card>
        )}

        {/* Configuration des alertes */}
        {config.enabled && (
          <Card title="Configuration des Alertes" className="shadow-sm">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Alertes avant expiration (jours)
                </label>
                <MultiSelect
                  value={config.days_before_expiry}
                  onChange={(e) => handleConfigChange('days_before_expiry', e.value)}
                  options={daysOptions}
                  placeholder="Sélectionner les délais d'alerte"
                  className="w-full"
                  display="chip"
                  disabled={isUpdatingSettings}
                />
                <small className="text-muted-foreground/90">
                  Les notifications seront envoyées aux délais sélectionnés avant l'expiration
                </small>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Destinataires par défaut
                </label>
                <MultiSelect
                  value={config.recipients}
                  onChange={(e) => handleConfigChange('recipients', e.value)}
                  options={recipientOptions}
                  placeholder="Sélectionner les destinataires"
                  className="w-full"
                  display="chip"
                  disabled={isUpdatingSettings}
                />
                <small className="text-muted-foreground/90">
                  Ces destinataires recevront toutes les notifications automatiques
                </small>
              </div>
            </div>
          </Card>
        )}

        {/* Aperçu de la configuration */}
        {config.enabled && (
          <Card title="Aperçu de la Configuration" className="shadow-sm bg-blue-50 dark:bg-blue-900/20">
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Statut:</span>
                <span className="text-green-600">Activé</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Fréquence:</span>
                <span>{config.frequency === 'daily' ? 'Quotidienne' : 'Hebdomadaire'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Canaux:</span>
                <span>
                  {[
                    config.email_enabled && 'Email',
                    config.sms_enabled && 'SMS'
                  ].filter(Boolean).join(', ') || 'Aucun'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Alertes:</span>
                <span>{config.days_before_expiry.sort((a, b) => b - a).join(', ')} jours</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Destinataires:</span>
                <span>{config.recipients.length} groupe(s)</span>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="flex justify-end gap-2 mt-6">
        <Button
          label="Annuler"
          severity="secondary"
          onClick={handleCancel}
          disabled={isUpdatingSettings || isSchedulingNotifications}
        />
        <Button
          label="Sauvegarder"
          icon="pi pi-save"
          onClick={handleSave}
          loading={isUpdatingSettings || isSchedulingNotifications}
          disabled={!hasChanges}
        />
      </div>
    </Dialog>
  );
};

export default NotificationSettings;