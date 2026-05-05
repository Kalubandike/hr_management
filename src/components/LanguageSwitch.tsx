import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import FR from '@/assets/fr.png';
import EN from '@/assets/en.png';
import { usePreferences } from '@/contexts/PreferencesContext';
import type { UserPreferences } from '@/types/preferences';

type Language = UserPreferences['language'];

interface LanguageOption {
  value: Language;
  label: string;
  flag: string;
}

const LANGUAGES: LanguageOption[] = [
  { value: 'fr', label: 'FR', flag: FR },
  { value: 'en', label: 'EN', flag: EN },
];

export default function LanguageSwitch() {
  const { t } = useTranslation();
  const { preferences, updatePreferences } = usePreferences();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (language: Language) => {
    if (language !== preferences.language) {
      updatePreferences({ language });
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
        <div className="w-9 h-9 rounded-md bg-muted"></div>
        <div className="w-9 h-9 rounded-md bg-muted"></div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg w-fit">
      {LANGUAGES.map(({ value, label, flag }) => {
        const active = preferences.language === value;
        return (
          <button
            key={value}
            onClick={() => handleChange(value)}
            className={`flex items-center justify-center w-9 h-9 rounded-md transition-all duration-200 ${
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-background hover:text-foreground'
            }`}
            title={label}
            aria-label={t('ui.language_switcher', 'Changer de langue') + ' — ' + label}
            aria-pressed={active}
            type="button"
          >
            <img
              src={flag}
              alt=""
              aria-hidden="true"
              className="w-5 h-5 rounded-sm object-cover"
            />
          </button>
        );
      })}
    </div>
  );
}
