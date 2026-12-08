import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { api } from './api/client';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import LoginModal from './components/LoginModal';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Members from './pages/Members';
import Settle from './pages/Settle';

function TourApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  // Quick-add modal triggers from Dashboard
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setError('');
      const [sum, mem, con, exp, itm] = await Promise.all([
        api.get('/summary'),
        api.get('/members'),
        api.get('/contributions'),
        api.get('/expenses'),
        api.get('/items'),
      ]);
      setSummary(sum);
      setMembers(mem);
      setContributions(con);
      setExpenses(exp);
      setItems(itm);
    } catch (err) {
      setError(err.message || 'Failed to load tour data.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        loadAll();
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [loadAll]);

  function handleQuickAddExpense() {
    setActiveTab('expenses');
    setExpenseModalOpen(true);
  }

  function handleQuickAddCash() {
    setActiveTab('members');
    setCashModalOpen(true);
  }

  return (
    <div className="min-h-screen pb-28">
      <TopBar />
      <main className="mx-auto max-w-md px-4 pt-4">
        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200/80 bg-rose-50/90 px-4 py-3 text-xs font-medium text-rose-700 backdrop-blur-sm">
            {error}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            summary={summary}
            onQuickAddExpense={handleQuickAddExpense}
            onQuickAddCash={handleQuickAddCash}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'expenses' && (
          <Expenses
            expenses={expenses}
            items={items}
            members={members}
            onRefresh={loadAll}
            modalOpen={expenseModalOpen}
            setModalOpen={setExpenseModalOpen}
          />
        )}

        {activeTab === 'members' && (
          <Members
            summary={summary}
            members={members}
            contributions={contributions}
            onRefresh={loadAll}
            cashModalOpen={cashModalOpen}
            setCashModalOpen={setCashModalOpen}
          />
        )}

        {activeTab === 'settle' && <Settle summary={summary} />}
      </main>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      <LoginModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TourApp />
    </AuthProvider>
  );
}
