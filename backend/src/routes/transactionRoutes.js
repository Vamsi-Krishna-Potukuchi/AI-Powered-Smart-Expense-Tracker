const express = require('express');
const router = express.Router();
const { addTransaction, getTransactions } = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

// Protect ALL routes in this file with JWT middleware
router.use(protect);

router.post('/', addTransaction);
router.get('/', getTransactions);

module.exports = router;