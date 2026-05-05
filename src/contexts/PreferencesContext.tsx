import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPreferences, PreferencesContextType, DEFAULT_PREFERENCES } from '@/types/preferences';

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
};

interface PreferencesProviderProps {
  children: React.ReactNode;
}

export const PreferencesProvider: React.FC<PreferencesProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('userPreferences');
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences);
        setPreferences({ ...DEFAULT_PREFERENCES, ...parsed });
      } catch (error) {
        console.error('Error parsing saved preferences:', error);
        setPreferences(DEFAULT_PREFERENCES);
      }
    }
  }, []);

  // Apply preferences when they change
  useEffect(() => {
    // Apply theme
    applyTheme(preferences.theme);
    
    // Apply language
    if (i18n.language !== preferences.language) {
      i18n.changeLanguage(preferences.language);
      localStorage.setItem('locale', preferences.language);
      document.cookie = `NEXT_LOCALE=${preferences.language}; path=/`;
    }
    
    // Apply timezone (store for later use in date formatting)
    localStorage.setItem('userTimezone', preferences.timezone);
    
    // Save to localStorage
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
  }, [preferences, i18n]);

  const applyTheme = (theme: string) => {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System preference
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemPrefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
    
    // Also save theme separately for ThemeSwitch component compatibility
    localStorage.setItem('theme', theme);
  };

  const updatePreferences = (newPreferences: Partial<UserPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPreferences }));
  };

  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
    localStorage.removeItem('userPreferences');
    localStorage.removeItem('theme');
    localStorage.removeItem('locale');
    localStorage.removeItem('userTimezone');
  };

  const value: PreferencesContextType = {
    preferences,
    updatePreferences,
    resetPreferences
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
};