import { useState, useEffect, useMemo } from 'react';
import { Transaction, FilterState, TransactionType } from '@/types/finance';

const STORAGE_KEY = 'finance_transactions';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  const [filters, setFilters] = useState<FilterState>({
    sortField: 'dueDate',
    sortDirection: 'asc',
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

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

  const addTransaction = (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const t: Transaction = { ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    setTransactions(prev => [...prev, t]);
  };

  const updateTransaction = (id: string, data: Partial<Transaction>) => {
    setTransactions(prev =>
      prev.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t)
    );
  };

  const softDelete = (id: string) => {
    updateTransaction(id, { status: 'excluido' });
  };

  const markAsPaid = (id: string) => {
    updateTransaction(id, { status: 'pago' });
  };

  // Dashboard stats
  const stats = useMemo(() => {
    const totalEntradas = activeTransactions
      .filter(t => t.type === 'entrada')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalSaidas = activeTransactions
      .filter(t => t.type === 'saida')
      .reduce((sum, t) => sum + t.amount, 0);
    const saldo = totalEntradas - totalSaidas;

    const aReceber = activeTransactions
      .filter(t => t.type === 'entrada' && t.status === 'pendente')
      .reduce((sum, t) => sum + t.amount, 0);
    const aPagar = activeTransactions
      .filter(t => t.type === 'saida' && t.status === 'pendente')
      .reduce((sum, t) => sum + t.amount, 0);

    const today = new Date().toISOString().split('T')[0];
    const pendentes = activeTransactions.filter(t => t.status === 'pendente').length;
    const atrasadas = activeTransactions.filter(
      t => t.status === 'pendente' && t.dueDate < today
    ).length;

    // Monthly data for charts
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

    // Category breakdown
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
  };
}
