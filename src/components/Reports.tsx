import { useMemo, useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { Transaction, Category } from '@/types/finance';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  categories: Category[];
}

const COLORS = ['#1a3e5e', '#b7b1a9', '#2d6a9f', '#8b7355', '#4a8fa8', '#c9a84c', '#6b8e6b', '#d4726a'];

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Reports({ transactions, categories }: ReportsProps) {
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterYear, setFilterYear] = useState<string>(new Date().getFullYear().toString());
  const [filterCat, setFilterCat] = useState<string>('');

  const active = useMemo(() => transactions.filter(t => t.status !== 'excluido'), [transactions]);

  const filtered = useMemo(() => {
    let result = active;
    if (filterMonth) result = result.filter(t => t.dueDate.substring(5, 7) === filterMonth);
    if (filterYear) result = result.filter(t => t.dueDate.substring(0, 4) === filterYear);
    if (filterCat) result = result.filter(t => t.categoryId === filterCat);
    return result;
  }, [active, filterMonth, filterYear, filterCat]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.filter(t => t.type === 'saida').forEach(t => {
      const name = categories.find(c => c.id === t.categoryId)?.name || 'Outros';
      map[name] = (map[name] || 0) + t.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filtered, categories]);

  const monthlyEvolution = useMemo(() => {
    const map: Record<string, { entradas: number; saidas: number }> = {};
    active.forEach(t => {
      const m = t.dueDate.substring(0, 7);
      if (!map[m]) map[m] = { entradas: 0, saidas: 0 };
      if (t.type === 'entrada') map[m].entradas += t.amount;
      else map[m].saidas += t.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([m, d]) => ({
        month: new Date(m + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        entradas: d.entradas,
        saidas: d.saidas,
        saldo: d.entradas - d.saidas,
      }));
  }, [active]);

  const topExpenses = useMemo(() =>
    filtered.filter(t => t.type === 'saida').sort((a, b) => b.amount - a.amount).slice(0, 5),
    [filtered]
  );

  const totalEntradas = filtered.filter(t => t.type === 'entrada').reduce((s, t) => s + t.amount, 0);
  const totalSaidas = filtered.filter(t => t.type === 'saida').reduce((s, t) => s + t.amount, 0);

  const daysInPeriod = useMemo(() => {
    if (filtered.length === 0) return 1;
    const dates = filtered.map(t => new Date(t.dueDate + 'T12:00:00').getTime());
    const range = (Math.max(...dates) - Math.min(...dates)) / (1000 * 60 * 60 * 24);
    return Math.max(range, 1);
  }, [filtered]);

  const avgDaily = totalSaidas / daysInPeriod;

  const years = [...new Set(active.map(t => t.dueDate.substring(0, 4)))].sort();
  const months = [
    { v: '', l: 'Todos' }, { v: '01', l: 'Jan' }, { v: '02', l: 'Fev' }, { v: '03', l: 'Mar' },
    { v: '04', l: 'Abr' }, { v: '05', l: 'Mai' }, { v: '06', l: 'Jun' }, { v: '07', l: 'Jul' },
    { v: '08', l: 'Ago' }, { v: '09', l: 'Set' }, { v: '10', l: 'Out' }, { v: '11', l: 'Nov' }, { v: '12', l: 'Dez' },
  ];

  return (
    <div className="space-y-4 pb-24">
      {/* Filters */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-3">
          <div className="flex gap-2 flex-wrap">
            <select value={filterYear} onChange={e => setFilterYear(e.target.value)}
              className="h-8 rounded-lg bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
              {years.length === 0 && <option value={filterYear}>{filterYear}</option>}
            </select>
            <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
              className="h-8 rounded-lg bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring">
              {months.map(m => <option key={m.v} value={m.v}>{m.l}</option>)}
            </select>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              className="h-8 rounded-lg bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">Todas categorias</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="border-none shadow-sm">
          <CardContent className="p-3 text-center">
            <TrendingUp className="w-4 h-4 text-success mx-auto mb-1" />
            <p className="text-[10px] text-muted-foreground">Entradas</p>
            <p className="text-xs font-bold">{formatCurrency(totalEntradas)}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-3 text-center">
            <TrendingDown className="w-4 h-4 text-destructive mx-auto mb-1" />
            <p className="text-[10px] text-muted-foreground">Saídas</p>
            <p className="text-xs font-bold">{formatCurrency(totalSaidas)}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-3 text-center">
            <Activity className="w-4 h-4 text-primary mx-auto mb-1" />
            <p className="text-[10px] text-muted-foreground">Média/dia</p>
            <p className="text-xs font-bold">{formatCurrency(avgDaily)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Bar chart by category */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold mb-3">Gastos por Categoria</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categoryData.length > 0 ? categoryData : [{ name: 'Sem dados', value: 0 }]} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(33 8% 78%)" />
              <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(0 0% 40%)" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={80} stroke="hsl(0 0% 40%)" />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="value" fill="#1a3e5e" radius={[0, 4, 4, 0]} name="Valor" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Line chart evolution */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold mb-3">Evolução Mensal</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyEvolution.length > 0 ? monthlyEvolution : [{ month: '-', entradas: 0, saidas: 0, saldo: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(33 8% 78%)" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(0 0% 40%)" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(0 0% 40%)" />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Line type="monotone" dataKey="entradas" stroke="#2d6a9f" strokeWidth={2} name="Entradas" dot={false} />
              <Line type="monotone" dataKey="saidas" stroke="#d4726a" strokeWidth={2} name="Saídas" dot={false} />
              <Line type="monotone" dataKey="saldo" stroke="#1a3e5e" strokeWidth={2} name="Saldo" dot={false} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Pie chart */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold mb-3">Distribuição de Despesas</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData.length > 0 ? categoryData : [{ name: 'Sem dados', value: 1 }]}
                cx="50%"
                cy="50%"
                outerRadius={75}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
                fontSize={9}
              >
                {(categoryData.length > 0 ? categoryData : [{ name: 'Sem dados', value: 1 }]).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top expenses */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold mb-3">Top 5 Maiores Despesas</h3>
          {topExpenses.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">Nenhuma despesa no período</p>
          ) : (
            <div className="space-y-2">
              {topExpenses.map((t, i) => (
                <div key={t.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.description}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {categories.find(c => c.id === t.categoryId)?.name}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-destructive">{formatCurrency(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
