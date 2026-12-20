const Transaction = require('../models/Transaction');

// @desc    Add a new income or expense
// @route   POST /api/transactions (Protected)
const addTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    if (!type || amount === undefined || !category) {
      return res.status(400).json({ message: 'Please provide type, amount, and category' });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: 'Type must be either income or expense' });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    const transaction = await Transaction.create({
      user: req.user._id, // Always taken from verified JWT, never from req.body!
      type,
      amount: Number(amount),
      category,
      description: description || '',
      date: date ? new Date(date) : Date.now()
    });

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction
    });
  } catch (error) {
    console.error('Add Transaction Error:', error.message);
    res.status(500).json({ message: 'Server error while adding transaction' });
  }
};

// @desc    Get all transactions for the logged-in user
// @route   GET /api/transactions (Protected)
const getTransactions = async (req, res) => {
  try {
    // Only fetch transactions belonging to req.user._id, newest first
    const transactions = await Transaction.find({ user: req.user._id }).sort({ date: -1 });

    res.status(200).json({
      count: transactions.length,
      transactions
    });
  } catch (error) {
    console.error('Get Transactions Error:', error.message);
    res.status(500).json({ message: 'Server error while fetching transactions' });
  }
};

module.exports = { addTransaction, getTransactions };