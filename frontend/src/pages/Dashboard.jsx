import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SummaryCards from '../components/SummaryCards';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import SpendingCharts from '../components/SpendingCharts';
import AiChatWidget from '../components/AiChatWidget';


const INITIAL_FILTERS = {
  type: '',
  category: '',
  startDate: '',
  endDate: ''
};

function Dashboard() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    savingsRate: 0,
    categoryBreakdown: [],
    incomeBreakdown: []
  });
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await api.get('/transactions/summary');
      setSummary(res.data);
    } catch (err) {
      console.error('Error fetching summary:', err);
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.category) params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const res = await api.get('/transactions', { params });
      setTransactions(res.data.transactions);
    } catch (err) {
      console.error('Error fetching transactions:', err);
    }
  }, [filters]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchSummary(), fetchTransactions()]);
    setLoading(false);
  }, [fetchSummary, fetchTransactions]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleEdit = (tx) => {
    setEditingTransaction(tx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      await api.delete(`/transactions/${id}`);
      if (editingTransaction?._id === id) {
        setEditingTransaction(null);
      }
      refreshAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete transaction');
    }
  };

  return (
    <div>
      <Navbar />
      <main className="dashboard-container">
        {loading ? (
          <p style={{ color: '#6b7280' }}>Loading your finances...</p>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <SpendingCharts summary={summary} />
            <AiChatWidget />
            <TransactionForm
              onSaved={refreshAll}
              editingTransaction={editingTransaction}
              onCancelEdit={() => setEditingTransaction(null)}
            />
            <TransactionList
              transactions={transactions}
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;