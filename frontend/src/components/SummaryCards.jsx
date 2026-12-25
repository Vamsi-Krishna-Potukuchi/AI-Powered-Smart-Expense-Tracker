function SummaryCards({ summary }) {
  const formatINR = (num) =>
    `₹${Number(num || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="summary-grid">
      <div className="summary-card income">
        <span className="summary-label">Total Income</span>
        <span className="summary-value">{formatINR(summary.totalIncome)}</span>
      </div>

      <div className="summary-card expense">
        <span className="summary-label">Total Expenses</span>
        <span className="summary-value">{formatINR(summary.totalExpense)}</span>
      </div>

      <div className="summary-card balance">
        <span className="summary-label">Net Balance</span>
        <span className="summary-value">{formatINR(summary.balance)}</span>
      </div>

      <div className="summary-card savings">
        <span className="summary-label">Savings Rate</span>
        <span className="summary-value">{summary.savingsRate || 0}%</span>
      </div>
    </div>
  );
}

export default SummaryCards;