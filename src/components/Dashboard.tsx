import { useMemo, useState } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Category } from '@/types/finance';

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
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const COLORS = ['#1a3e5e', '#b7b1a9', '#2d6a9f', '#8b7355', '#4a8fa8', '#c9a84c'];

export default function Dashboard({ stats, categories }: DashboardProps) {
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');

  const pieData = useMemo(() => {
    return Object.entries(stats.categoryBreakdown).map(([catId, value]) => ({
      name: categories.find(c => c.id === catId)?.name || 'Sem categoria',
      value,
    }));
  }, [stats.categoryBreakdown, categories]);

  return (
    <div className="space-y-4 pb-24">
      {/* Saldo Card */}
      <Card className="border-none shadow-lg bg-primary">
        <CardContent className="p-5">
          <p className="text-sm font-medium text-primary-foreground/70">Saldo Atual</p>
          <p className={`text-3xl font-bold mt-1 text-primary-foreground`}>
            {formatCurrency(stats.saldo)}
          </p>
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-xs text-primary-foreground/80">{formatCurrency(stats.totalEntradas)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-xs text-primary-foreground/80">{formatCurrency(stats.totalSaidas)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground">A Receber</span>
            </div>
            <p className="text-lg font-semibold">{formatCurrency(stats.aReceber)}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">A Pagar</span>
            </div>
            <p className="text-lg font-semibold">{formatCurrency(stats.aPagar)}</p>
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
              >
                Barras
              </button>
              <button
                onClick={() => setChartType('pie')}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  chartType === 'pie' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'
                }`}
              >
                Pizza
              </button>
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
