import { useState } from 'react';
import { Plus, LayoutDashboard, List, Tag, Settings as SettingsIcon, Calendar, BarChart3, Target, Repeat } from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { useAccounts } from '@/hooks/useAccounts';
import { useSettings } from '@/hooks/useSettings';
import { useGoals } from '@/hooks/useGoals';
import { Transaction } from '@/types/finance';
import Dashboard from '@/components/Dashboard';
import TransactionList from '@/components/TransactionList';
import TransactionForm from '@/components/TransactionForm';
import CategoryManager from '@/components/CategoryManager';
import Settings from '@/components/Settings';
import FinancialCalendar from '@/components/FinancialCalendar';
import Reports from '@/components/Reports';
import GoalsManager from '@/components/GoalsManager';
import logo from '@/assets/logo.png';

type Tab = 'dashboard' | 'transactions' | 'calendar' | 'reports' | 'categories' | 'goals' | 'settings';

export default function Index() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [showMoreTabs, setShowMoreTabs] = useState(false);

  const {
    transactions, allActive, stats, filters, setFilters,
    addTransaction, updateTransaction, softDelete, markAsPaid,
  } = useTransactions();

  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const { accounts } = useAccounts();
  const { settings, updateSettings } = useSettings();
  const { goals, addGoal, updateGoal, deleteGoal } = useGoals();

  const handleEdit = (t: Transaction) => {
    setEditTransaction(t);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditTransaction(null);
  };

  const categorySpending = stats.categoryBreakdown;

  const tabLabels: Record<Tab, string> = {
    dashboard: 'Dashboard',
    transactions: 'Lançamentos',
    calendar: 'Calendário',
    reports: 'Relatórios',
    categories: 'Categorias',
    goals: 'Metas',
    settings: 'Configurações',
  };

  const mainTabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Início', icon: <LayoutDashboard className="w-5 h-5" /> },
    { key: 'transactions', label: 'Lançamentos', icon: <List className="w-5 h-5" /> },
    { key: 'calendar', label: 'Calendário', icon: <Calendar className="w-5 h-5" /> },
    { key: 'reports', label: 'Relatórios', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const moreTabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'categories', label: 'Categorias', icon: <Tag className="w-5 h-5" /> },
    { key: 'goals', label: 'Metas', icon: <Target className="w-5 h-5" /> },
    { key: 'settings', label: 'Configurações', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-primary px-4 pt-10 pb-3 safe-area-top">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <img src={logo} alt="CS Connect" className="h-8 w-auto rounded" />
          <div>
            <h1 className="text-lg font-bold text-primary-foreground leading-tight">
              {tabLabels[activeTab]}
            </h1>
            <p className="text-[10px] text-primary-foreground/60">CS Connect Finanças</p>
          </div>
        </div>
      </header>

      {/* Secondary nav for more tabs */}
      {(activeTab === 'categories' || activeTab === 'goals' || activeTab === 'settings') && (
        <div className="bg-card border-b border-border px-4">
          <div className="flex gap-1 max-w-lg mx-auto overflow-x-auto scrollbar-hide py-2">
            {moreTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <main className="px-4 py-4 max-w-lg mx-auto">
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            categories={categories}
            transactions={allActive || []}
            hideValues={settings.hideValues}
          />
        )}
        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            categories={categories}
            filters={filters}
            setFilters={setFilters}
            onMarkPaid={markAsPaid}
            onEdit={handleEdit}
            onDelete={softDelete}
          />
        )}
        {activeTab === 'calendar' && (
          <FinancialCalendar
            transactions={allActive || []}
            categories={categories}
            onSelectTransaction={handleEdit}
          />
        )}
        {activeTab === 'reports' && (
          <Reports
            transactions={allActive || []}
            categories={categories}
          />
        )}
        {activeTab === 'categories' && (
          <CategoryManager
            categories={categories}
            onAdd={addCategory}
            onUpdate={updateCategory}
            onDelete={deleteCategory}
          />
        )}
        {activeTab === 'goals' && (
          <GoalsManager
            goals={goals}
            categories={categories}
            onAdd={addGoal}
            onUpdate={updateGoal}
            onDelete={deleteGoal}
            categorySpending={categorySpending}
          />
        )}
        {activeTab === 'settings' && (
          <Settings
            settings={settings}
            onUpdate={updateSettings}
            transactions={allActive || []}
          />
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed right-4 bottom-24 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex max-w-lg mx-auto">
          {mainTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 pt-3 transition-colors ${
                activeTab === tab.key ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
          {/* More button */}
          <button
            onClick={() => {
              if (['categories', 'goals', 'settings'].includes(activeTab)) {
                setActiveTab('dashboard');
              } else {
                setActiveTab('categories');
              }
            }}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 pt-3 transition-colors ${
              ['categories', 'goals', 'settings'].includes(activeTab) ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <SettingsIcon className="w-5 h-5" />
            <span className="text-[10px] font-medium">Mais</span>
          </button>
        </div>
      </nav>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          categories={categories}
          accounts={accounts}
          editTransaction={editTransaction}
          onSave={addTransaction}
          onUpdate={updateTransaction}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
