import { useState, useEffect } from 'react';
import { FinancialGoal } from '@/types/finance';

const STORAGE_KEY = 'finance_goals';

export function useGoals() {
  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  }, [goals]);

  const addGoal = (data: Omit<FinancialGoal, 'id' | 'createdAt'>) => {
    setGoals(prev => [...prev, { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]);
  };

  const updateGoal = (id: string, data: Partial<FinancialGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...data } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return { goals, addGoal, updateGoal, deleteGoal };
}
