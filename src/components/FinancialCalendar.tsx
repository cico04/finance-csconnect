import { useState, useMemo } from 'react';
import { Transaction, Category } from '@/types/finance';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  transactions: Transaction[];
  categories: Category[];
  onSelectTransaction: (t: Transaction) => void;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function FinancialCalendar({ transactions, categories, onSelectTransaction }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const transactionsByDay = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    transactions.forEach(t => {
      if (t.status === 'excluido') return;
      const day = t.dueDate;
      if (!map[day]) map[day] = [];
      map[day].push(t);
    });
    return map;
  }, [transactions]);

  const today = new Date().toISOString().split('T')[0];

  const navigateMonth = (dir: number) => {
    setCurrentDate(new Date(year, month + dir, 1));
    setSelectedDay(null);
  };

  const monthName = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const getDayKey = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getDayStatus = (dayKey: string) => {
    const txs = transactionsByDay[dayKey] || [];
    if (txs.length === 0) return null;
    const hasOverdue = txs.some(t => t.status === 'pendente' && t.dueDate < today);
    const hasPaid = txs.some(t => t.status === 'pago');
    const hasPending = txs.some(t => t.status === 'pendente' && t.dueDate >= today);
    const hasEntrada = txs.some(t => t.type === 'entrada');
    const hasSaida = txs.some(t => t.type === 'saida');
    return { hasOverdue, hasPaid, hasPending, hasEntrada, hasSaida, count: txs.length };
  };

  const selectedTransactions = selectedDay ? (transactionsByDay[selectedDay] || []) : [];

  return (
    <div className="space-y-4 pb-24">
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => navigateMonth(-1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-semibold capitalize">{monthName}</h3>
            <button onClick={() => navigateMonth(1)} className="p-2 rounded-lg hover:bg-muted transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Week headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} className="text-center text-[10px] font-medium text-muted-foreground py-1">{d}</div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayKey = getDayKey(day);
              const status = getDayStatus(dayKey);
              const isToday = dayKey === today;
              const isSelected = dayKey === selectedDay;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(dayKey === selectedDay ? null : dayKey)}
                  className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-all ${
                    isSelected ? 'bg-primary text-primary-foreground' :
                    isToday ? 'bg-accent text-accent-foreground' :
                    'hover:bg-muted'
                  }`}
                >
                  <span className="font-medium">{day}</span>
                  {status && (
                    <div className="flex gap-0.5 mt-0.5">
                      {status.hasOverdue && <span className="w-1 h-1 rounded-full bg-destructive" />}
                      {status.hasPending && <span className="w-1 h-1 rounded-full bg-warning" />}
                      {status.hasPaid && <span className="w-1 h-1 rounded-full bg-success" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-destructive" /><span className="text-[10px] text-muted-foreground">Atrasado</span></div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warning" /><span className="text-[10px] text-muted-foreground">Pendente</span></div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success" /><span className="text-[10px] text-muted-foreground">Pago</span></div>
          </div>
        </CardContent>
      </Card>

      {/* Selected day transactions */}
      {selectedDay && (
        <div className="space-y-2 animate-fade-in">
          <h4 className="text-xs font-semibold text-muted-foreground px-1">
            {new Date(selectedDay + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h4>
          {selectedTransactions.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">Nenhum lançamento neste dia</p>
          ) : (
            selectedTransactions.map(t => {
              const cat = categories.find(c => c.id === t.categoryId);
              return (
                <Card
                  key={t.id}
                  className="p-3 border-none shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => onSelectTransaction(t)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${t.type === 'entrada' ? 'bg-success' : 'bg-destructive'}`} />
                        <span className="text-sm font-medium">{t.description}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className={`px-1.5 py-0.5 rounded ${
                          t.status === 'pago' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                        }`}>{t.status}</span>
                        {cat && <span>{cat.name}</span>}
                      </div>
                    </div>
                    <span className={`text-sm font-bold ${t.type === 'entrada' ? 'text-success' : 'text-destructive'}`}>
                      {t.type === 'entrada' ? '+' : '-'}{formatCurrency(t.amount)}
                    </span>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
