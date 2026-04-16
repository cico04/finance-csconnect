import { useState, useEffect, useCallback } from 'react';
import { AppSettings } from '@/types/finance';

const STORAGE_KEY = 'finance_settings';

const defaultSettings: AppSettings = {
  userName: 'Usuário',
  theme: 'light',
  currency: 'BRL',
  dateFormat: 'dd/MM/yyyy',
  hideValues: false,
  notifications: true,
  pinEnabled: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const formatCurrency = useCallback((value: number) => {
    const currencyMap = { BRL: 'BRL', USD: 'USD', EUR: 'EUR' };
    const localeMap = { BRL: 'pt-BR', USD: 'en-US', EUR: 'de-DE' };
    return value.toLocaleString(localeMap[settings.currency], {
      style: 'currency',
      currency: currencyMap[settings.currency],
    });
  }, [settings.currency]);

  return { settings, updateSettings, formatCurrency };
}
