export type TransactionType = 'entrada' | 'saida';
export type TransactionStatus = 'pendente' | 'pago' | 'excluido';
export type RecurrenceFrequency = 'semanal' | 'mensal' | 'anual';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  dueDate: string;
  status: TransactionStatus;
  categoryId: string;
  accountId?: string;
  notes?: string;
  isRecurring?: boolean;
  recurrence?: {
    frequency: RecurrenceFrequency;
    endDate?: string;
    parentId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  createdAt: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'carteira' | 'conta_bancaria' | 'cartao_credito' | 'caixa';
  balance: number;
  createdAt: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  type: 'economia' | 'limite_gastos' | 'reserva';
  targetAmount: number;
  currentAmount: number;
  categoryId?: string;
  deadline?: string;
  createdAt: string;
}

export interface AppSettings {
  userName: string;
  theme: 'light' | 'dark';
  currency: 'BRL' | 'USD' | 'EUR';
  dateFormat: 'dd/MM/yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';
  hideValues: boolean;
  notifications: boolean;
  pinEnabled: boolean;
  pin?: string;
}

export type SortField = 'dueDate' | 'amount' | 'description' | 'status' | 'type';
export type SortDirection = 'asc' | 'desc';

export interface FilterState {
  type?: TransactionType;
  status?: 'pendente' | 'pago';
  categoryId?: string;
  accountId?: string;
  search?: string;
  sortField: SortField;
  sortDirection: SortDirection;
}
