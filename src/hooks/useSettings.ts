import { useState, useEffect, useCallback } from 'react';
import { AppSettings } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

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
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  const fetchSettings = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setSettings({
        userName: data.user_name,
        theme: data.theme as AppSettings['theme'],
        currency: data.currency as AppSettings['currency'],
        dateFormat: data.date_format as AppSettings['dateFormat'],
        hideValues: data.hide_values,
        notifications: data.notifications,
        pinEnabled: data.pin_enabled,
        pin: data.pin || undefined,
      });
    }
  }, [user]);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));

    if (!user) return;
    const dbUpdates: any = {};
    if (updates.userName !== undefined) dbUpdates.user_name = updates.userName;
    if (updates.theme !== undefined) dbUpdates.theme = updates.theme;
    if (updates.currency !== undefined) dbUpdates.currency = updates.currency;
    if (updates.dateFormat !== undefined) dbUpdates.date_format = updates.dateFormat;
    if (updates.hideValues !== undefined) dbUpdates.hide_values = updates.hideValues;
    if (updates.notifications !== undefined) dbUpdates.notifications = updates.notifications;
    if (updates.pinEnabled !== undefined) dbUpdates.pin_enabled = updates.pinEnabled;
    if (updates.pin !== undefined) dbUpdates.pin = updates.pin;

    if (Object.keys(dbUpdates).length > 0) {
      await supabase.from('profiles').update(dbUpdates).eq('user_id', user.id);
    }
  }, [user]);

  const formatCurrency = useCallback((value: number) => {
    const localeMap = { BRL: 'pt-BR', USD: 'en-US', EUR: 'de-DE' };
    return value.toLocaleString(localeMap[settings.currency], {
      style: 'currency',
      currency: settings.currency,
    });
  }, [settings.currency]);

  return { settings, updateSettings, formatCurrency };
}
