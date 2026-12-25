const ALL_CATEGORIES = [
  'Food',
  'Rent',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Education',
  'Salary',
  'Internship',
  'Freelance',
  'Investment',
  'Gift',
  'Other'
];

function TransactionList({ transactions, filters, onFilterChange, onResetFilters, onEdit, onDelete }) {
  const formatDate = (isoDate) =>
    new Date(isoDate).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

  const formatINR = (num) =>
    `₹${Number(num || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="card">
      <div className="list-header">
        <h3 className="card-title" style={{ marginBottom: 0 }}>
          Transaction History ({transactions.length})
        </h3>
        <button type="button" onClick={onResetFilters} className="btn-secondary">
          Reset Filters
        </button>
      </div>

      {/* Filter Controls */}
      <div className="filter-bar">
        <select
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => onFilterChange('startDate', e.target.value)}
          title="Start Date"
        />

        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => onFilterChange('endDate', e.target.value)}
          title="End Date"
        />
      </div>

      {/* Transaction Table */}
      {transactions.length === 0 ? (
        <p className="empty-state">No transactions match your current filters.</p>
      ) : (
        <div className="table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  <td>{formatDate(tx.date)}</td>
                  <td>
                    <span className="category-pill">{tx.category}</span>
                  </td>
                  <td>{tx.description || '—'}</td>
                  <td>
                    <span className={`type-badge ${tx.type}`}>{tx.type}</span>
                  </td>
                  <td
                    style={{ textAlign: 'right', fontWeight: 600 }}
                    className={tx.type === 'income' ? 'text-income' : 'text-expense'}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" onClick={() => onEdit(tx)} className="btn-action edit">
                      Edit
                    </button>
                    <button type="button" onClick={() => onDelete(tx._id)} className="btn-action delete">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TransactionList;