import { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

function SpendingCharts({ summary }) {
  const [pieMode, setPieMode] = useState('expense'); // 'expense' or 'income'

  const pieData =
    pieMode === 'expense'
      ? summary.categoryBreakdown || []
      : summary.incomeBreakdown || [];

  const barData = [
    { name: 'Income', amount: summary.totalIncome || 0, fill: '#10b981' },
    { name: 'Expenses', amount: summary.totalExpense || 0, fill: '#ef4444' },
    { name: 'Net Balance', amount: Math.max(summary.balance || 0, 0), fill: '#2563eb' }
  ];

  const formatINR = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="charts-grid">
      {/* Chart 1: Expense / Income Category Pie Chart */}
      <div className="card">
        <div className="chart-header">
          <h3 className="card-title" style={{ marginBottom: 0 }}>
            {pieMode === 'expense' ? 'Spending by Category' : 'Income by Category'}
          </h3>
          <div className="chart-toggle">
            <button
              type="button"
              className={`toggle-btn ${pieMode === 'expense' ? 'active' : ''}`}
              onClick={() => setPieMode('expense')}
            >
              Expenses
            </button>
            <button
              type="button"
              className={`toggle-btn ${pieMode === 'income' ? 'active' : ''}`}
              onClick={() => setPieMode('income')}
            >
              Income
            </button>
          </div>
        </div>

        {pieData.length === 0 ? (
          <p className="empty-state">No {pieMode} data yet.</p>
        ) : (
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ category, percent }) =>
                    `${category} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINR(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Chart 2: Income vs Expenses vs Balance Bar Chart */}
      <div className="card">
        <h3 className="card-title">Cash Flow Overview</h3>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(val) => `₹${val}`} />
              <Tooltip formatter={(value) => formatINR(value)} />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {barData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default SpendingCharts;