import { useMemo, useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Clock, AlertTriangle, Eye, EyeOff, Zap, Target, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Category, Transaction } from '@/types/finance';

interface DashboardProps {
  stats: {
    totalEntradas: number;
    totalSaidas: number;
    saldo: number;
    aReceber: number;
    aPagar: number;
    pendentes: number;
    atrasadas: number;
    chartData: { month: string; entradas: number; saidas: number }[];
    categoryBreakdown: Record<string, number>;
  };
  categories: Category[];
  transactions: Transaction[];
  hideValues?: boolean;
  monthlyGoal?: number;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const COLORS = ['#1a3e5e', '#b7b1a9', '#2d6a9f', '#8b7355', '#4a8fa8', '#c9a84c'];

export default function Dashboard({ stats, categories, transactions, hideValues = false, monthlyGoal }: DashboardProps) {
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');
  const [valuesHidden, setValuesHidden] = useState(hideValues);

  const displayValue = (v: number) => valuesHidden ? '••••••' : formatCurrency(v);

  const pieData = useMemo(() => {
    return Object.entries(stats.categoryBreakdown).map(([catId, value]) => ({
      name: categories.find(c => c.id === catId)?.name || 'Sem categoria',
      value,
    }));
  }, [stats.categoryBreakdown, categories]);

  // Smart features
  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().substring(0, 7);

  const active = useMemo(() => transactions.filter(t => t.status !== 'excluido'), [transactions]);

  const monthComparison = useMemo(() => {
    const thisMonthEntradas = active.filter(t => t.dueDate.startsWith(currentMonth) && t.type === 'entrada').reduce((s, t) => s + t.amount, 0);
    const thisMonthSaidas = active.filter(t => t.dueDate.startsWith(currentMonth) && t.type === 'saida').reduce((s, t) => s + t.amount, 0);
    const lastMonthEntradas = active.filter(t => t.dueDate.startsWith(lastMonth) && t.type === 'entrada').reduce((s, t) => s + t.amount, 0);
    const lastMonthSaidas = active.filter(t => t.dueDate.startsWith(lastMonth) && t.type === 'saida').reduce((s, t) => s + t.amount, 0);
    return {
      thisMonthEntradas, thisMonthSaidas,
      lastMonthEntradas, lastMonthSaidas,
      entradasDiff: lastMonthEntradas > 0 ? ((thisMonthEntradas - lastMonthEntradas) / lastMonthEntradas) * 100 : 0,
      saidasDiff: lastMonthSaidas > 0 ? ((thisMonthSaidas - lastMonthSaidas) / lastMonthSaidas) * 100 : 0,
    };
  }, [active, currentMonth, lastMonth]);

  const upcomingDue = useMemo(() => {
    const todayStr = today.toISOString().split('T')[0];
    const in7days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return active
      .filter(t => t.status === 'pendente' && t.dueDate >= todayStr && t.dueDate <= in7days)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [active, today]);

  const topExpenses = useMemo(() =>
    active.filter(t => t.type === 'saida' && t.dueDate.startsWith(currentMonth))
      .sort((a, b) => b.amount - a.amount).slice(0, 3),
    [active, currentMonth]
  );

  // Projection
  const projection = useMemo(() => {
    const dayOfMonth = today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const remainingDays = daysInMonth - dayOfMonth;
    const dailyRate = dayOfMonth > 0 ? monthComparison.thisMonthSaidas / dayOfMonth : 0;
    const projectedTotal = monthComparison.thisMonthSaidas + (dailyRate * remainingDays);
    const projectedSaldo = stats.saldo - (dailyRate * remainingDays);
    return { projectedTotal, projectedSaldo, dailyRate };
  }, [monthComparison, stats.saldo, today]);

  // Health indicator
  const healthScore = useMemo(() => {
    if (stats.totalEntradas === 0) return 50;
    const ratio = (stats.totalEntradas - stats.totalSaidas) / stats.totalEntradas;
    return Math.max(0, Math.min(100, Math.round(ratio * 100 + 50)));
  }, [stats]);

  const healthColor = healthScore >= 70 ? 'text-success' : healthScore >= 40 ? 'text-warning' : 'text-destructive';
  const healthLabel = healthScore >= 70 ? 'Saudável' : healthScore >= 40 ? 'Atenção' : 'Crítico';

  return (
    <div className="space-y-4 pb-24">
      {/* Saldo Card */}
      <Card className="border-none shadow-lg bg-primary">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-primary-foreground/70">Saldo Atual</p>
            <button onClick={() => setValuesHidden(!valuesHidden)} className="text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors">
              {valuesHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-3xl font-bold mt-1 text-primary-foreground">
            {displayValue(stats.saldo)}
          </p>
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-xs text-primary-foreground/80">{displayValue(stats.totalEntradas)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-xs text-primary-foreground/80">{displayValue(stats.totalSaidas)}</span>
            </div>
          </div>
          {/* Health indicator */}
          <div className="mt-3 pt-3 border-t border-primary-foreground/10 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${healthScore >= 70 ? 'bg-success' : healthScore >= 40 ? 'bg-warning' : 'bg-destructive'}`} />
            <span className="text-xs text-primary-foreground/70">Saúde financeira: <span className="font-semibold text-primary-foreground">{healthLabel}</span></span>
          </div>
        </CardContent>
      </Card>

      {/* Month comparison */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground">A Receber</span>
            </div>
            <p className="text-lg font-semibold">{displayValue(stats.aReceber)}</p>
            {!valuesHidden && monthComparison.entradasDiff !== 0 && (
              <span className={`text-[10px] ${monthComparison.entradasDiff > 0 ? 'text-success' : 'text-destructive'}`}>
                {monthComparison.entradasDiff > 0 ? '↑' : '↓'} {Math.abs(monthComparison.entradasDiff).toFixed(0)}% vs mês ant.
              </span>
            )}
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">A Pagar</span>
            </div>
            <p className="text-lg font-semibold">{displayValue(stats.aPagar)}</p>
            {!valuesHidden && monthComparison.saidasDiff !== 0 && (
              <span className={`text-[10px] ${monthComparison.saidasDiff > 0 ? 'text-destructive' : 'text-success'}`}>
                {monthComparison.saidasDiff > 0 ? '↑' : '↓'} {Math.abs(monthComparison.saidasDiff).toFixed(0)}% vs mês ant.
              </span>
            )}
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-warning" />
              <span className="text-xs text-muted-foreground">Pendentes</span>
            </div>
            <p className="text-lg font-semibold">{stats.pendentes}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Atrasadas</span>
            </div>
            <p className="text-lg font-semibold">{stats.atrasadas}</p>
          </CardContent>
        </Card>
      </div>

      {/* Insight card */}
      {!valuesHidden && (
        <Card className="border-none shadow-sm bg-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-accent" />
              <h3 className="text-xs font-semibold">Insights</h3>
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              {projection.dailyRate > 0 && (
                <p>📊 Gasto médio diário: <span className="font-medium text-foreground">{formatCurrency(projection.dailyRate)}</span></p>
              )}
              {projection.projectedSaldo !== stats.saldo && (
                <p>📈 Projeção de saldo no fim do mês: <span className={`font-medium ${projection.projectedSaldo >= 0 ? 'text-success' : 'text-destructive'}`}>{formatCurrency(projection.projectedSaldo)}</span></p>
              )}
              {stats.atrasadas > 0 && (
                <p>⚠️ Você tem <span className="font-medium text-destructive">{stats.atrasadas} conta(s) atrasada(s)</span></p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming dues */}
      {upcomingDue.length > 0 && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Próximos Vencimentos
            </h3>
            <div className="space-y-2">
              {upcomingDue.map(t => (
                <div key={t.id} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${t.type === 'entrada' ? 'bg-success' : 'bg-destructive'}`} />
                    <span className="text-xs truncate max-w-[150px]">{t.description}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {new Date(t.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </span>
                    <span className={`text-xs font-bold ${t.type === 'entrada' ? 'text-success' : 'text-destructive'}`}>
                      {!valuesHidden ? formatCurrency(t.amount) : '••••'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top expenses this month */}
      {topExpenses.length > 0 && !valuesHidden && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" /> Maiores Gastos do Mês
            </h3>
            <div className="space-y-2">
              {topExpenses.map((t, i) => (
                <div key={t.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                  <span className="text-xs flex-1 truncate">{t.description}</span>
                  <span className="text-xs font-bold text-destructive">{formatCurrency(t.amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chart */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Visão Geral</h3>
            <div className="flex rounded-lg overflow-hidden border border-border">
              <button
                onClick={() => setChartType('bar')}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  chartType === 'bar' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'
                }`}
              >Barras</button>
              <button
                onClick={() => setChartType('pie')}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  chartType === 'pie' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'
                }`}
              >Pizza</button>
            </div>
          </div>

          {chartType === 'bar' ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.chartData.length > 0 ? stats.chartData : [{ month: 'Sem dados', entradas: 0, saidas: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(33 8% 78%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(0 0% 40%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(0 0% 40%)" />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="entradas" fill="#1a3e5e" radius={[4, 4, 0, 0]} name="Entradas" />
                <Bar dataKey="saidas" fill="#b7b1a9" radius={[4, 4, 0, 0]} name="Saídas" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData.length > 0 ? pieData : [{ name: 'Sem dados', value: 1 }]}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                  fontSize={10}
                >
                  {(pieData.length > 0 ? pieData : [{ name: 'Sem dados', value: 1 }]).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
