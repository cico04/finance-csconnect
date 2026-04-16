import { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, FilterState } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    sortField: 'dueDate',
    sortDirection: 'asc',
  });

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('due_date', { ascending: true });

    if (data) {
      setTransactions(data.map(t => ({
        id: t.id,
        type: t.type as Transaction['type'],
        description: t.description,
        amount: Number(t.amount),
        dueDate: t.due_date,
        status: t.status as Transaction['status'],
        categoryId: t.category_id || '',
        accountId: t.account_id || undefined,
        notes: t.notes || undefined,
        isRecurring: t.is_recurring || false,
        recurrence: t.recurrence_frequency ? {
          frequency: t.recurrence_frequency as any,
          endDate: t.recurrence_end_date || undefined,
          parentId: t.recurrence_parent_id || undefined,
        } : undefined,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
      })));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const activeTransactions = useMemo(
    () => transactions.filter(t => t.status !== 'excluido'),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    let result = [...activeTransactions];
    if (filters.type) result = result.filter(t => t.type === filters.type);
    if (filters.status) result = result.filter(t => t.status === filters.status);
    if (filters.categoryId) result = result.filter(t => t.categoryId === filters.categoryId);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      result = result.filter(t => t.description.toLowerCase().includes(s));
    }
    result.sort((a, b) => {
      const field = filters.sortField;
      let cmp = 0;
      if (field === 'amount') cmp = a.amount - b.amount;
      else if (field === 'dueDate') cmp = a.dueDate.localeCompare(b.dueDate);
      else cmp = String(a[field]).localeCompare(String(b[field]));
      return filters.sortDirection === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [activeTransactions, filters]);

  const addTransaction = useCallback(async (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    await supabase.from('transactions').insert({
      user_id: user.id,
      type: data.type,
      description: data.description,
      amount: data.amount,
      due_date: data.dueDate,
      status: data.status,
      category_id: data.categoryId || null,
      account_id: data.accountId || null,
      notes: data.notes || null,
      is_recurring: data.isRecurring || false,
      recurrence_frequency: data.recurrence?.frequency || null,
      recurrence_end_date: data.recurrence?.endDate || null,
      recurrence_parent_id: data.recurrence?.parentId || null,
    });
    await fetchTransactions();
  }, [user, fetchTransactions]);

  const updateTransaction = useCallback(async (id: string, data: Partial<Transaction>) => {
    const updateData: any = {};
    if (data.type !== undefined) updateData.type = data.type;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.amount !== undefined) updateData.amount = data.amount;
    if (data.dueDate !== undefined) updateData.due_date = data.dueDate;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.categoryId !== undefined) updateData.category_id = data.categoryId;
    if (data.accountId !== undefined) updateData.account_id = data.accountId;
    if (data.notes !== undefined) updateData.notes = data.notes;

    await supabase.from('transactions').update(updateData).eq('id', id);
    await fetchTransactions();
  }, [fetchTransactions]);

  const softDelete = useCallback(async (id: string) => {
    await supabase.from('transactions').update({ status: 'excluido' }).eq('id', id);
    await fetchTransactions();
  }, [fetchTransactions]);

  const markAsPaid = useCallback(async (id: string) => {
    await supabase.from('transactions').update({ status: 'pago' }).eq('id', id);
    await fetchTransactions();
  }, [fetchTransactions]);

  const stats = useMemo(() => {
    const totalEntradas = activeTransactions.filter(t => t.type === 'entrada').reduce((s, t) => s + t.amount, 0);
    const totalSaidas = activeTransactions.filter(t => t.type === 'saida').reduce((s, t) => s + t.amount, 0);
    const saldo = totalEntradas - totalSaidas;
    const aReceber = activeTransactions.filter(t => t.type === 'entrada' && t.status === 'pendente').reduce((s, t) => s + t.amount, 0);
    const aPagar = activeTransactions.filter(t => t.type === 'saida' && t.status === 'pendente').reduce((s, t) => s + t.amount, 0);
    const today = new Date().toISOString().split('T')[0];
    const pendentes = activeTransactions.filter(t => t.status === 'pendente').length;
    const atrasadas = activeTransactions.filter(t => t.status === 'pendente' && t.dueDate < today).length;

    const monthlyData: Record<string, { entradas: number; saidas: number }> = {};
    activeTransactions.forEach(t => {
      const month = t.dueDate.substring(0, 7);
      if (!monthlyData[month]) monthlyData[month] = { entradas: 0, saidas: 0 };
      if (t.type === 'entrada') monthlyData[month].entradas += t.amount;
      else monthlyData[month].saidas += t.amount;
    });

    const chartData = Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, data]) => ({
        month: new Date(month + '-01').toLocaleDateString('pt-BR', { month: 'short' }),
        entradas: data.entradas,
        saidas: data.saidas,
      }));

    const categoryBreakdown: Record<string, number> = {};
    activeTransactions.forEach(t => {
      if (!categoryBreakdown[t.categoryId]) categoryBreakdown[t.categoryId] = 0;
      categoryBreakdown[t.categoryId] += t.amount;
    });

    return { totalEntradas, totalSaidas, saldo, aReceber, aPagar, pendentes, atrasadas, chartData, categoryBreakdown };
  }, [activeTransactions]);

  return {
    transactions: filteredTransactions,
    allActive: activeTransactions,
    stats,
    filters,
    setFilters,
    addTransaction,
    updateTransaction,
    softDelete,
    markAsPaid,
    loading,
  };
}
