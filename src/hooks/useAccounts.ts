import { useState, useEffect, useCallback } from 'react';
import { Account } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useAccounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);

  const fetchAccounts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', user.id)
      .order('name');

    if (data) {
      setAccounts(data.map(a => ({
        id: a.id,
        name: a.name,
        type: a.type as Account['type'],
        balance: Number(a.balance),
        createdAt: a.created_at,
      })));
    }
  }, [user]);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const addAccount = useCallback(async (name: string, type: Account['type']) => {
    if (!user) return;
    await supabase.from('accounts').insert({ user_id: user.id, name, type });
    await fetchAccounts();
  }, [user, fetchAccounts]);

  const updateAccount = useCallback(async (id: string, data: Partial<Account>) => {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.type) updateData.type = data.type;
    if (data.balance !== undefined) updateData.balance = data.balance;
    await supabase.from('accounts').update(updateData).eq('id', id);
    await fetchAccounts();
  }, [fetchAccounts]);

  const deleteAccount = useCallback(async (id: string) => {
    await supabase.from('accounts').delete().eq('id', id);
    await fetchAccounts();
  }, [fetchAccounts]);

  return { accounts, addAccount, updateAccount, deleteAccount };
}
