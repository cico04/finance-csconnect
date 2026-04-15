import { useState, useEffect } from 'react';
import { Transaction, TransactionType, Category } from '@/types/finance';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TransactionFormProps {
  categories: Category[];
  editTransaction?: Transaction | null;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate?: (id: string, data: Partial<Transaction>) => void;
  onClose: () => void;
}

export default function TransactionForm({ categories, editTransaction, onSave, onUpdate, onClose }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('saida');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setDescription(editTransaction.description);
      setAmount(editTransaction.amount.toString());
      setDueDate(editTransaction.dueDate);
      setCategoryId(editTransaction.categoryId);
      setNotes(editTransaction.notes || '');
    }
  }, [editTransaction]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      type,
      description,
      amount: parseFloat(amount),
      dueDate,
      status: editTransaction?.status || ('pendente' as const),
      categoryId,
      notes: notes || undefined,
    };

    if (editTransaction && onUpdate) {
      onUpdate(editTransaction.id, data);
    } else {
      onSave(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card rounded-t-2xl sm:rounded-2xl p-5 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">
            {editTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Toggle */}
          <div className="flex rounded-xl overflow-hidden border border-border">
            <button
              type="button"
              onClick={() => setType('entrada')}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                type === 'entrada' ? 'bg-success text-success-foreground' : 'bg-card text-muted-foreground'
              }`}
            >
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setType('saida')}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                type === 'saida' ? 'bg-destructive text-destructive-foreground' : 'bg-card text-muted-foreground'
              }`}
            >
              Saída
            </button>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Descrição *</label>
            <Input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Ex: Pagamento fornecedor"
              required
              className="bg-background border-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Valor (R$) *</label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0,00"
              required
              className="bg-background border-none text-lg font-semibold"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Data de Vencimento *</label>
            <Input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              required
              className="bg-background border-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Categoria *</label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              required
              className="w-full h-10 rounded-lg bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Observações</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Observações opcionais..."
              rows={2}
              className="w-full rounded-lg bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          <Button type="submit" className="w-full h-12 text-base font-semibold">
            {editTransaction ? 'Salvar Alterações' : 'Criar Lançamento'}
          </Button>
        </form>
      </div>
    </div>
  );
}
