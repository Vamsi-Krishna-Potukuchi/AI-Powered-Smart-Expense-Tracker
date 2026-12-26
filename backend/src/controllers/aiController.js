const axios = require('axios');
const Transaction = require('../models/Transaction');

const getAiUrl = () => process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Helper: Compute live MongoDB financial summary for a specific user
const buildUserSummary = async (userId) => {
  const totals = await Transaction.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$type', totalAmount: { $sum: '$amount' } } }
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

  const categoryBreakdown = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense' } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, category: '$_id', total: 1 } }
  ]);

  return { totalIncome, totalExpense, balance, savingsRate, categoryBreakdown };
};

// Helper: Sync 1 transaction to ChromaDB (non-blocking on AI outage)
const syncTransactionToAI = async (tx) => {
  try {
    await axios.post(`${getAiUrl()}/sync-transaction`, {
      id: String(tx._id),
      user_id: String(tx.user),
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      description: tx.description || '',
      date: new Date(tx.date).toISOString()
    });
  } catch (err) {
    console.warn('AI Sync Warning (Add/Update):', err.message);
  }
};

// Helper: Delete 1 transaction from ChromaDB (non-blocking on AI outage)
const deleteTransactionFromAI = async (txId) => {
  try {
    await axios.delete(`${getAiUrl()}/delete-transaction/${txId}`);
  } catch (err) {
    console.warn('AI Sync Warning (Delete):', err.message);
  }
};

// @desc    Bulk-sync all existing MongoDB transactions for the logged-in user into ChromaDB
// @route   POST /api/ai/sync (Protected)
const syncAllUserTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id });
    const formatted = transactions.map((tx) => ({
      id: String(tx._id),
      user_id: String(tx.user),
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      description: tx.description || '',
      date: new Date(tx.date).toISOString()
    }));

    const aiRes = await axios.post(`${getAiUrl()}/sync-bulk`, {
      transactions: formatted
    });

    res.status(200).json({
      message: 'Transactions synced with AI assistant',
      syncedCount: aiRes.data.count
    });
  } catch (error) {
    console.error('AI Bulk Sync Error:', error.message);
    res.status(503).json({ message: 'AI service is currently unavailable' });
  }
};

// @desc    Ask the AI assistant a question about the logged-in user's finances
// @route   POST /api/ai/ask (Protected)
const askAI = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Please provide a question' });
    }

    const summary = await buildUserSummary(req.user._id);

    const aiRes = await axios.post(`${getAiUrl()}/ask`, {
      user_id: String(req.user._id), // Always from verified JWT!
      question: question.trim(),
      summary
    });

    res.status(200).json(aiRes.data);
  } catch (error) {
    console.error('Ask AI Error:', error.message);
    res.status(503).json({ message: 'AI service is currently unavailable. Make sure Python AI service is running.' });
  }
};

// @desc    Generate personalized spending insights & budget suggestions
// @route   GET /api/ai/insights (Protected)
const getAIInsights = async (req, res) => {
  try {
    const summary = await buildUserSummary(req.user._id);

    const aiRes = await axios.post(`${getAiUrl()}/insights`, {
      user_id: String(req.user._id),
      summary
    });

    res.status(200).json(aiRes.data);
  } catch (error) {
    console.error('AI Insights Error:', error.message);
    res.status(503).json({ message: 'AI service is currently unavailable. Make sure Python AI service is running.' });
  }
};

module.exports = {
  syncTransactionToAI,
  deleteTransactionFromAI,
  syncAllUserTransactions,
  askAI,
  getAIInsights
};