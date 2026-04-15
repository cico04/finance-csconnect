import { useState } from 'react';
import { Plus, LayoutDashboard, List, Tag } from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { Transaction } from '@/types/finance';
import Dashboard from '@/components/Dashboard';
import TransactionList from '@/components/TransactionList';
import TransactionForm from '@/components/TransactionForm';
import CategoryManager from '@/components/CategoryManager';

type Tab = 'dashboard' | 'transactions' | 'categories';

export default function Index() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);

  const {
    transactions, stats, filters, setFilters,
    addTransaction, updateTransaction, softDelete, markAsPaid,
  } = useTransactions();

  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();

  const handleEdit = (t: Transaction) => {
    setEditTransaction(t);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditTransaction(null);
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Início', icon: <LayoutDashboard className="w-5 h-5" /> },
    { key: 'transactions', label: 'Lançamentos', icon: <List className="w-5 h-5" /> },
    { key: 'categories', label: 'Categorias', icon: <Tag className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-primary px-4 pt-12 pb-4 safe-area-top">
        <h1 className="text-xl font-bold text-primary-foreground">
          {activeTab === 'dashboard' ? 'Dashboard' :
           activeTab === 'transactions' ? 'Lançamentos' : 'Categorias'}
        </h1>
      </header>

      {/* Content */}
      <main className="px-4 py-4 max-w-lg mx-auto">
        {activeTab === 'dashboard' && (
          <Dashboard stats={stats} categories={categories} />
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
        {activeTab === 'categories' && (
          <CategoryManager
            categories={categories}
            onAdd={addCategory}
            onUpdate={updateCategory}
            onDelete={deleteCategory}
          />
        )}
      </main>

      {/* FAB - New Transaction */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed right-4 bottom-24 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex max-w-lg mx-auto">
          {tabs.map(tab => (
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
        </div>
      </nav>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          categories={categories}
          editTransaction={editTransaction}
          onSave={addTransaction}
          onUpdate={updateTransaction}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
