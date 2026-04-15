import { useState } from 'react';
import { Transaction, Category } from '@/types/finance';
import { Check, Edit2, Trash2, ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FilterState, SortField } from '@/types/finance';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  filters: FilterState;
  setFilters: (f: FilterState | ((prev: FilterState) => FilterState)) => void;
  onMarkPaid: (id: string) => void;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDate = (d: string) =>
  new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');

function getDueStatus(dueDate: string, status: string): 'overdue' | 'soon' | 'normal' {
  if (status === 'pago') return 'normal';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + 'T12:00:00');
  const diff = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return 'overdue';
  if (diff <= 3) return 'soon';
  return 'normal';
}

export default function TransactionList({
  transactions, categories, filters, setFilters, onMarkPaid, onEdit, onDelete,
}: TransactionListProps) {
  const [showFilters, setShowFilters] = useState(false);

  const toggleSort = (field: SortField) => {
    setFilters(prev => ({
      ...prev,
      sortField: field,
      sortDirection: prev.sortField === field && prev.sortDirection === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (filters.sortField !== field) return null;
    return filters.sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  return (
    <div className="space-y-3 pb-24">
      {/* Search & Filter Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar lançamento..."
            className="pl-9 bg-card border-none shadow-sm h-10"
            value={filters.search || ''}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`h-10 w-10 flex items-center justify-center rounded-lg shadow-sm transition-colors ${
            showFilters ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground'
          }`}
        >
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <Card className="p-3 border-none shadow-sm animate-fade-in space-y-3">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilters({ ...filters, type: undefined })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                !filters.type ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Todos</button>
            <button
              onClick={() => setFilters({ ...filters, type: 'entrada' })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filters.type === 'entrada' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Entradas</button>
            <button
              onClick={() => setFilters({ ...filters, type: 'saida' })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filters.type === 'saida' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Saídas</button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilters({ ...filters, status: undefined })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                !filters.status ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Todos</button>
            <button
              onClick={() => setFilters({ ...filters, status: 'pendente' })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filters.status === 'pendente' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Pendentes</button>
            <button
              onClick={() => setFilters({ ...filters, status: 'pago' })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filters.status === 'pago' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >Pagos</button>
          </div>
          <div className="flex gap-2 flex-wrap text-xs">
            <span className="text-muted-foreground py-1">Ordenar:</span>
            {([['dueDate', 'Data'], ['amount', 'Valor'], ['description', 'Descrição']] as [SortField, string][]).map(([f, label]) => (
              <button
                key={f}
                onClick={() => toggleSort(f)}
                className={`px-3 py-1 rounded-full font-medium flex items-center gap-1 transition-colors ${
                  filters.sortField === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}
              >
                {label} <SortIcon field={f} />
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Transaction Items */}
      {transactions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Nenhum lançamento encontrado
        </div>
      ) : (
        transactions.map(t => {
          const dueStatus = getDueStatus(t.dueDate, t.status);
          const category = categories.find(c => c.id === t.categoryId);

          return (
            <Card
              key={t.id}
              className={`p-4 border-none shadow-sm transition-all ${
                dueStatus === 'overdue' ? 'border-l-4 !border-l-destructive' :
                dueStatus === 'soon' ? 'border-l-4 !border-l-warning' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      t.type === 'entrada'
                        ? 'bg-success/10 text-success'
                        : 'bg-destructive/10 text-destructive'
                    }`}>
                      {t.type === 'entrada' ? 'Entrada' : 'Saída'}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      t.status === 'pago'
                        ? 'bg-success/10 text-success'
                        : 'bg-warning/10 text-warning'
                    }`}>
                      {t.status === 'pago' ? 'Pago' : 'Pendente'}
                    </span>
                  </div>
                  <p className="font-medium text-sm truncate">{t.description}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span>{formatDate(t.dueDate)}</span>
                    {category && <span>• {category.name}</span>}
                  </div>
                </div>
                <p className={`text-base font-bold ml-3 ${
                  t.type === 'entrada' ? 'text-success' : 'text-destructive'
                }`}>
                  {t.type === 'entrada' ? '+' : '-'}{formatCurrency(t.amount)}
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                {t.status === 'pendente' && (
                  <button
                    onClick={() => onMarkPaid(t.id)}
                    className="flex items-center gap-1.5 text-xs text-success font-medium hover:bg-success/10 px-2 py-1 rounded-md transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" /> Pagar
                  </button>
                )}
                <button
                  onClick={() => onEdit(t)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium hover:bg-muted px-2 py-1 rounded-md transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => onDelete(t.id)}
                  className="flex items-center gap-1.5 text-xs text-destructive font-medium hover:bg-destructive/10 px-2 py-1 rounded-md transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}
