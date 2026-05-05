import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { Divider } from 'primereact/divider';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Globe, Bell, Clock } from 'lucide-react';
import { usePreferences } from '@/contexts/PreferencesContext';
import { UserPreferences, AVAILABLE_TIMEZONES } from '@/types/preferences';
import { useToast } from '@/hooks/useToast';

interface UserPreferencesDialogProps {
  visible: boolean;
  onHide: () => void;
}

const UserPreferencesDialog: React.FC<UserPreferencesDialogProps> = ({ visible, onHide }) => {
  const { t } = useTranslation();
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  const { showToast } = useToast();
  const [localPreferences, setLocalPreferences] = useState<UserPreferences>(preferences);

  // Reset local state when dialog opens
  React.useEffect(() => {
    if (visible) {
      setLocalPreferences(preferences);
    }
  }, [visible, preferences]);

  const themeOptions = [
    { 
      label: t('ui.light_theme'), 
      value: 'light', 
      icon: <Sun size={16} className="mr-2" /> 
    },
    { 
      label: t('ui.dark_theme'), 
      value: 'dark', 
      icon: <Moon size={16} className="mr-2" /> 
    }
  ];

  const languageOptions = [
    { 
      label: t('ui.french'), 
      value: 'fr', 
      icon: <Globe size={16} className="mr-2" /> 
    },
    { 
      label: t('ui.english'), 
      value: 'en', 
      icon: <Globe size={16} className="mr-2" /> 
    }
  ];

  const timezoneOptions = AVAILABLE_TIMEZONES.map(tz => ({
    label: tz.label,
    value: tz.value,
    icon: <Clock size={16} className="mr-2" />
  }));

  const handleSave = () => {
    try {
      updatePreferences(localPreferences);
      showToast(
        'success',
        t('ui.preferences_saved'),
        t('ui.preferences_saved'),
        3000
      );
      onHide();
    } catch (error) {
      showToast(
        'error',
        t('ui.preferences_error'),
        t('ui.preferences_error'),
        5000
      );
    }
  };

  const handleReset = () => {
    resetPreferences();
    setLocalPreferences(preferences);
    showToast(
      'info',
      t('actions.clear'),
      t('forms.preferences_reset'),
      3000
    );
  };

  const itemTemplate = (option: any) => {
    return (
      <div className="flex items-center">
        {option.icon}
        <span>{option.label}</span>
      </div>
    );
  };

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={
        <div className="flex items-center gap-2">
          <i className="pi pi-cog" />
          <span>{t('ui.user_preferences')}</span>
        </div>
      }
      style={{ width: '500px' }}
      modal
      className="p-fluid"
    >
      <div className="space-y-2">
        {/* Theme Selection */}
        <div className="bg-background rounded p-2">
          <div className="flex items-center gap-2 mb-2">
            <Sun size={20} className="text-primary" />
            <h3 className="font-semibold m-0">{t('ui.theme')}</h3>
          </div>
          <Dropdown
            value={localPreferences.theme}
            options={themeOptions}
            onChange={(e) => setLocalPreferences(prev => ({ ...prev, theme: e.value }))}
            optionValue='value'
            itemTemplate={itemTemplate}
            placeholder={t('ui.theme')}
            className="w-full"
          />
        </div>

        {/* Language Selection */}
        <div className="bg-background rounded p-2">
          <div className="flex items-center gap-2 mb-2">
            <Globe size={20} className="text-primary" />
            <h3 className="font-semibold m-0">{t('ui.language')}</h3>
          </div>
          <Dropdown
            value={localPreferences.language}
            options={languageOptions}
            onChange={(e) => setLocalPreferences(prev => ({ ...prev, language: e.value }))}
            optionValue='value'
            itemTemplate={itemTemplate}
            placeholder={t('ui.language')}
            className="w-full"
          />
        </div>

        {/* Notifications Toggle */}
        <div className="bg-background rounded p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={20} className="text-primary" />
              <h3 className="font-semibold m-0">{t('ui.notifications')}</h3>
            </div>
            <InputSwitch
              checked={localPreferences.notifications}
              onChange={(e) => setLocalPreferences(prev => ({ ...prev, notifications: e.value }))}
            />
          </div>
        </div>

        {/* Timezone Selection */}
        <div className="bg-background rounded p-2">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={20} className="text-primary" />
            <h3 className="font-semibold m-0">{t('ui.timezone')}</h3>
          </div>
          <Dropdown
            value={localPreferences.timezone}
            options={timezoneOptions}
            onChange={(e) => setLocalPreferences(prev => ({ ...prev, timezone: e.value }))}
            optionValue='value'
            itemTemplate={itemTemplate}
            placeholder={t('ui.timezone')}
            className="w-full"
            filter
            filterBy="label"
          />
        </div>

        <Divider />

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <Button
            label={t('forms.reset')}
            icon="pi pi-refresh"
            severity="secondary"
            outlined
            onClick={handleReset}
          />
            <Button
              label={t('ui.save_preferences')}
              icon="pi pi-check"
              onClick={handleSave}
            />
        </div>
      </div>
    </Dialog>
  );
};

export default UserPreferencesDialog;