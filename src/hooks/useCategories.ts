import { useState, useEffect } from 'react';
import { Category } from '@/types/finance';

const STORAGE_KEY = 'finance_categories';

const defaultCategories: Category[] = [
  { id: '1', name: 'Vendas', createdAt: new Date().toISOString() },
  { id: '2', name: 'Serviços', createdAt: new Date().toISOString() },
  { id: '3', name: 'Aluguel', createdAt: new Date().toISOString() },
  { id: '4', name: 'Fornecedores', createdAt: new Date().toISOString() },
  { id: '5', name: 'Salários', createdAt: new Date().toISOString() },
  { id: '6', name: 'Outros', createdAt: new Date().toISOString() },
];

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultCategories;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  }, [categories]);

  const addCategory = (name: string) => {
    const newCat: Category = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
    };
    setCategories(prev => [...prev, newCat]);
  };

  const updateCategory = (id: string, name: string) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  return { categories, addCategory, updateCategory, deleteCategory };
}
