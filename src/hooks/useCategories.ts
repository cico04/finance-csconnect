import { useState, useEffect, useCallback } from 'react';
import { Category } from '@/types/finance';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useCategories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  const fetchCategories = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', user.id)
      .order('name');

    if (data) {
      setCategories(data.map(c => ({
        id: c.id,
        name: c.name,
        icon: c.icon || undefined,
        createdAt: c.created_at,
      })));
    }
  }, [user]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const addCategory = useCallback(async (name: string) => {
    if (!user) return;
    await supabase.from('categories').insert({ user_id: user.id, name });
    await fetchCategories();
  }, [user, fetchCategories]);

  const updateCategory = useCallback(async (id: string, name: string) => {
    await supabase.from('categories').update({ name }).eq('id', id);
    await fetchCategories();
  }, [fetchCategories]);

  const deleteCategory = useCallback(async (id: string) => {
    await supabase.from('categories').delete().eq('id', id);
    await fetchCategories();
  }, [fetchCategories]);

  return { categories, addCategory, updateCategory, deleteCategory };
}
