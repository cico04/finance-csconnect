import { useState, useEffect, useCallback } from 'react';
import { FinancialGoal } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<FinancialGoal[]>([]);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setGoals(data.map(g => ({
        id: g.id,
        name: g.name,
        type: g.type as FinancialGoal['type'],
        targetAmount: Number(g.target_amount),
        currentAmount: Number(g.current_amount),
        categoryId: g.category_id || undefined,
        deadline: g.deadline || undefined,
        createdAt: g.created_at,
      })));
    }
  }, [user]);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const addGoal = useCallback(async (data: Omit<FinancialGoal, 'id' | 'createdAt'>) => {
    if (!user) return;
    await supabase.from('goals').insert({
      user_id: user.id,
      name: data.name,
      type: data.type,
      target_amount: data.targetAmount,
      current_amount: data.currentAmount,
      category_id: data.categoryId || null,
      deadline: data.deadline || null,
    });
    await fetchGoals();
  }, [user, fetchGoals]);

  const updateGoal = useCallback(async (id: string, data: Partial<FinancialGoal>) => {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.type) updateData.type = data.type;
    if (data.targetAmount !== undefined) updateData.target_amount = data.targetAmount;
    if (data.currentAmount !== undefined) updateData.current_amount = data.currentAmount;
    if (data.categoryId !== undefined) updateData.category_id = data.categoryId;
    if (data.deadline !== undefined) updateData.deadline = data.deadline;
    await supabase.from('goals').update(updateData).eq('id', id);
    await fetchGoals();
  }, [fetchGoals]);

  const deleteGoal = useCallback(async (id: string) => {
    await supabase.from('goals').delete().eq('id', id);
    await fetchGoals();
  }, [fetchGoals]);

  return { goals, addGoal, updateGoal, deleteGoal };
}
