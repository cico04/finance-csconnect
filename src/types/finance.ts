export type TransactionType = 'entrada' | 'saida';
export type TransactionStatus = 'pendente' | 'pago' | 'excluido';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  dueDate: string;
  status: TransactionStatus;
  categoryId: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  createdAt: string;
}

export type SortField = 'dueDate' | 'amount' | 'description' | 'status' | 'type';
export type SortDirection = 'asc' | 'desc';

export interface FilterState {
  type?: TransactionType;
  status?: 'pendente' | 'pago';
  categoryId?: string;
  search?: string;
  sortField: SortField;
  sortDirection: SortDirection;
}
