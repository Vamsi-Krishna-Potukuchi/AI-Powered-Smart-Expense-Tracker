const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { syncTransactionToAI, deleteTransactionFromAI } = require('./aiController');

// @desc    Add a new income or expense
// @route   POST /api/transactions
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
      user: req.user._id,
      type,
      amount: Number(amount),
      category,
      description: description || '',
      date: date ? new Date(date) : Date.now()
    });
    syncTransactionToAI(transaction);

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction
    });
  } catch (error) {
    console.error('Add Transaction Error:', error.message);
    res.status(500).json({ message: 'Server error while adding transaction' });
  }
};

// @desc    Get all transactions for logged-in user (with optional filters)
// @route   GET /api/transactions?type=expense&category=Food&startDate=2026-12-01&endDate=2026-12-31
const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate } = req.query;

    // Always enforce user isolation first!
    const filter = { user: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    if (category) {
      // Case-insensitive match (e.g., "food" matches "Food")
      filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // Include the entire end day
        filter.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    res.status(200).json({
      count: transactions.length,
      transactions
    });
  } catch (error) {
    console.error('Get Transactions Error:', error.message);
    res.status(500).json({ message: 'Server error while fetching transactions' });
  }
};

// @desc    Update an existing transaction (only if owned by logged-in user)
// @route   PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const { type, amount, category, description, date } = req.body;

    if (type && !['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: 'Type must be either income or expense' });
    }

    if (amount !== undefined && Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Find by BOTH _id AND user so users can only update their own records
    const updatedTransaction = await Transaction.findOneAndUpdate(
      { _id: id, user: req.user._id },
      {
        ...(type && { type }),
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(category && { category }),
        ...(description !== undefined && { description }),
        ...(date && { date: new Date(date) })
      },
      { new: true, runValidators: true } // Return the updated doc, not the old one
    );

    if (!updatedTransaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    syncTransactionToAI(updatedTransaction);

    res.status(200).json({
      message: 'Transaction updated successfully',
      transaction: updatedTransaction
    });
  } catch (error) {
    console.error('Update Transaction Error:', error.message);
    res.status(500).json({ message: 'Server error while updating transaction' });
  }
};

// @desc    Delete a transaction (only if owned by logged-in user)
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const deleted = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    deleteTransactionFromAI(id);

    res.status(200).json({
      message: 'Transaction deleted successfully',
      deletedId: id
    });
  } catch (error) {
    console.error('Delete Transaction Error:', error.message);
    res.status(500).json({ message: 'Server error while deleting transaction' });
  }
};

// @desc    Get monthly or overall income, expense, balance & category breakdown
// @route   GET /api/transactions/summary?month=12&year=2026
const getTransactionSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const matchStage = { user: req.user._id };

    // Optional month & year filter (e.g., month=12&year=2026)
    if (month && year) {
      const m = Number(month) - 1; // JS months are 0-indexed (0 = Jan, 11 = Dec)
      const y = Number(year);
      matchStage.date = {
        $gte: new Date(y, m, 1),
        $lt: new Date(y, m + 1, 1)
      };
    }

    // 1. Total income vs total expense
    const totals = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    totals.forEach((item) => {
      if (item._id === 'income') totalIncome = item.totalAmount;
      if (item._id === 'expense') totalExpense = item.totalAmount;
    });

    const balance = totalIncome - totalExpense;
    const savingsRate =
      totalIncome > 0 ? Number(((balance / totalIncome) * 100).toFixed(1)) : 0;

    // 2. Expense breakdown by category (for Pie Chart!)
    const categoryBreakdown = await Transaction.aggregate([
      { $match: { ...matchStage, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      },
      { $sort: { total: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1
        }
      }
    ]);
    // 3. Income breakdown by category
    const incomeBreakdown = await Transaction.aggregate([
      { $match: { ...matchStage, type: 'income' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      },
      { $sort: { total: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1
        }
      }
    ]);

    res.status(200).json({
      totalIncome,
      totalExpense,
      balance,
      savingsRate,
      categoryBreakdown,
      incomeBreakdown

    });
  } catch (error) {
    console.error('Summary Error:', error.message);
    res.status(500).json({ message: 'Server error while generating summary' });
  }
};

module.exports = {
  addTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary
};