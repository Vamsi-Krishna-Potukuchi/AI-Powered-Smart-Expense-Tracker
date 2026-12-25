import { useState, useEffect } from 'react';
import api from '../api/axios';

const EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Education',
  'Other'
];

const INCOME_CATEGORIES = ['Salary', 'Internship', 'Freelance', 'Investment', 'Gift', 'Other'];

function TransactionForm({ onSaved, editingTransaction, onCancelEdit }) {
  const today = new Date().toISOString().split('T')[0];

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(editingTransaction);
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  // Whenever user clicks "Edit" on a row, pre-fill the form inputs
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDescription(editingTransaction.description || '');
      setDate(new Date(editingTransaction.date).toISOString().split('T')[0]);
      setError('');
    } else {
      setType('expense');
      setAmount('');
      setCategory('Food');
      setDescription('');
      setDate(today);
      setError('');
    }
  }, [editingTransaction, today]);

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(newType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      type,
      amount: Number(amount),
      category,
      description,
      date
    };

    try {
      if (isEditing) {
        await api.put(`/transactions/${editingTransaction._id}`, payload);
        onCancelEdit(); // Exit edit mode
      } else {
        await api.post('/transactions', payload);
        setAmount('');
        setDescription('');
        setDate(today);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save transaction');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`card ${isEditing ? 'editing-card' : ''}`}>
      <h3 className="card-title">
        {isEditing ? 'Edit Transaction' : 'Add Transaction'}
      </h3>
      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} className="tx-form">
        <div className="tx-form-row">
          <div className="form-group">
            <label>Type</label>
            <select value={type} onChange={(e) => handleTypeChange(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 250"
              required
            />
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="tx-form-bottom">
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label>Description (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Lunch with friends"
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {isEditing && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="btn-secondary"
                style={{ height: '40px', padding: '0 16px' }}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="btn-primary"
              style={{ width: 'auto', padding: '10px 24px', height: '40px' }}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : '+ Add'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default TransactionForm;