import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SummaryCards from '../components/SummaryCards';
import TransactionForm from '../components/TransactionForm';

function Dashboard() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    savingsRate: 0,
    categoryBreakdown: [],
    incomeBreakdown: []
  });
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await api.get('/transactions/summary');
      setSummary(res.data);
    } catch (err) {
      console.error('Error fetching summary:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div>
      <Navbar />
      <main className="dashboard-container">
        {loading ? (
          <p style={{ color: '#6b7280' }}>Loading your finances...</p>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <TransactionForm onTransactionAdded={fetchSummary} />
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;