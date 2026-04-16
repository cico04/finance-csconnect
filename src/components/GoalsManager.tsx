import { useState } from 'react';
import { FinancialGoal, Category } from '@/types/finance';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Plus, Target, Trash2, AlertTriangle } from 'lucide-react';

interface GoalsManagerProps {
  goals: FinancialGoal[];
  categories: Category[];
  onAdd: (data: Omit<FinancialGoal, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, data: Partial<FinancialGoal>) => void;
  onDelete: (id: string) => void;
  categorySpending: Record<string, number>;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function GoalsManager({ goals, categories, onAdd, onUpdate, onDelete, categorySpending }: GoalsManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<FinancialGoal['type']>('economia');
  const [targetAmount, setTargetAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleAdd = () => {
    if (!name || !targetAmount) return;
    onAdd({
      name,
      type,
      targetAmount: parseFloat(targetAmount),
      currentAmount: 0,
      categoryId: categoryId || undefined,
      deadline: deadline || undefined,
    });
    setName('');
    setTargetAmount('');
    setCategoryId('');
    setDeadline('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4 pb-24">
      <Button onClick={() => setShowForm(!showForm)} className="w-full">
        <Plus className="w-4 h-4 mr-2" /> Nova Meta
      </Button>

      {showForm && (
        <Card className="border-none shadow-sm animate-fade-in">
          <CardContent className="p-4 space-y-3">
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Nome da meta" className="bg-background border-none" />
            <select value={type} onChange={e => setType(e.target.value as FinancialGoal['type'])}
              className="w-full h-10 rounded-lg bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="economia">Meta de Economia</option>
              <option value="limite_gastos">Limite de Gastos</option>
              <option value="reserva">Reserva de Emergência</option>
            </select>
            <Input type="number" step="0.01" value={targetAmount} onChange={e => setTargetAmount(e.target.value)}
              placeholder="Valor alvo (R$)" className="bg-background border-none" />
            {type === 'limite_gastos' && (
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
                className="w-full h-10 rounded-lg bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Todas categorias</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
            <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="bg-background border-none" />
            <Button onClick={handleAdd} className="w-full">Criar Meta</Button>
          </CardContent>
        </Card>
      )}

      {goals.length === 0 && !showForm && (
        <p className="text-center text-muted-foreground text-sm py-8">Nenhuma meta cadastrada</p>
      )}

      {goals.map(goal => {
        let progress = 0;
        let current = goal.currentAmount;
        let exceeded = false;

        if (goal.type === 'limite_gastos') {
          const spent = goal.categoryId
            ? (categorySpending[goal.categoryId] || 0)
            : Object.values(categorySpending).reduce((s, v) => s + v, 0);
          current = spent;
          progress = Math.min((spent / goal.targetAmount) * 100, 100);
          exceeded = spent > goal.targetAmount;
        } else {
          progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
        }

        return (
          <Card key={goal.id} className={`border-none shadow-sm transition-all ${exceeded ? 'ring-2 ring-destructive/30' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Target className={`w-4 h-4 ${exceeded ? 'text-destructive' : 'text-primary'}`} />
                  <div>
                    <h4 className="text-sm font-semibold">{goal.name}</h4>
                    <span className="text-[10px] text-muted-foreground capitalize">
                      {goal.type.replace('_', ' ')}
                      {goal.categoryId && ` • ${categories.find(c => c.id === goal.categoryId)?.name}`}
                    </span>
                  </div>
                </div>
                <button onClick={() => onDelete(goal.id)} className="p-1 rounded-md hover:bg-destructive/10 text-destructive transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <Progress value={progress} className="h-2 mb-2" />

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {formatCurrency(current)} / {formatCurrency(goal.targetAmount)}
                </span>
                <span className={`text-xs font-bold ${exceeded ? 'text-destructive' : progress >= 100 ? 'text-success' : 'text-primary'}`}>
                  {progress.toFixed(0)}%
                </span>
              </div>

              {exceeded && (
                <div className="flex items-center gap-1 mt-2 text-xs text-destructive">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Limite ultrapassado em {formatCurrency(current - goal.targetAmount)}</span>
                </div>
              )}

              {goal.type !== 'limite_gastos' && (
                <div className="flex gap-2 mt-3">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Adicionar valor"
                    className="h-8 bg-background border-none text-xs"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const val = parseFloat((e.target as HTMLInputElement).value);
                        if (val > 0) {
                          onUpdate(goal.id, { currentAmount: goal.currentAmount + val });
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                </div>
              )}

              {goal.deadline && (
                <p className="text-[10px] text-muted-foreground mt-2">
                  Prazo: {new Date(goal.deadline + 'T12:00:00').toLocaleDateString('pt-BR')}
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
