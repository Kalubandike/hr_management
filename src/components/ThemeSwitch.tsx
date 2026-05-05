import { useState, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { usePreferences } from '@/contexts/PreferencesContext';

export default function ThemeSwitch() {
  const { preferences, updatePreferences } = usePreferences();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    updatePreferences({ theme: newTheme });
  };

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
        <div className="w-9 h-9 rounded-md bg-muted"></div>
        <div className="w-9 h-9 rounded-md bg-muted"></div>
        <div className="w-9 h-9 rounded-md bg-muted"></div>
      </div>
    );
  }

  const themes = [
    { value: 'light' as const, icon: Sun, label: 'Light' },
    { value: 'dark' as const, icon: Moon, label: 'Dark' },
    // { value: 'system' as const, icon: Monitor, label: 'System' }
  ];

  return (
      <div className="flex items-center gap-1 p-1 bg-muted rounded-lg w-fit">
        {themes.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            onClick={() => handleThemeChange(value)}
            className={`
              flex items-center justify-center w-9 h-9 rounded-md
              transition-all duration-200
              ${preferences.theme === value 
                ? 'bg-primary text-primary-foreground shadow-sm' 
                : 'text-muted-foreground hover:bg-background hover:text-foreground'
              }
            `}
            title={label}
            aria-label={`Switch to ${label} theme`}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
  );
}