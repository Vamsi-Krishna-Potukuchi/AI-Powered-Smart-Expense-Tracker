const express = require('express');
const router = express.Router();
const {
  syncAllUserTransactions,
  askAI,
  getAIInsights
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/sync', syncAllUserTransactions);
router.post('/ask', askAI);
router.get('/insights', getAIInsights);

module.exports = router;