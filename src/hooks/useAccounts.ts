import { useState, useEffect } from 'react';
import { Account } from '@/types/finance';

const STORAGE_KEY = 'finance_accounts';

const defaultAccounts: Account[] = [
  { id: 'acc-1', name: 'Carteira', type: 'carteira', balance: 0, createdAt: new Date().toISOString() },
  { id: 'acc-2', name: 'Conta Bancária', type: 'conta_bancaria', balance: 0, createdAt: new Date().toISOString() },
  { id: 'acc-3', name: 'Cartão de Crédito', type: 'cartao_credito', balance: 0, createdAt: new Date().toISOString() },
  { id: 'acc-4', name: 'Caixa da Empresa', type: 'caixa', balance: 0, createdAt: new Date().toISOString() },
];

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultAccounts;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  }, [accounts]);

  const addAccount = (name: string, type: Account['type']) => {
    setAccounts(prev => [...prev, {
      id: crypto.randomUUID(),
      name,
      type,
      balance: 0,
      createdAt: new Date().toISOString(),
    }]);
  };

  const updateAccount = (id: string, data: Partial<Account>) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  return { accounts, addAccount, updateAccount, deleteAccount };
}
