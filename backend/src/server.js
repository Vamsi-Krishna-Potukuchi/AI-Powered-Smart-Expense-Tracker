const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// 1. Load environment variables from .env
dotenv.config();

// 2. Connect to MongoDB Atlas
connectDB();

// 3. Initialize Express
const app = express();

// 4. Global Middleware
app.use(cors());
app.use(express.json());

// 5. Routes
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Expense Tracker API'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Expense Tracker Backend is running!'
  });
});

// 6. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});