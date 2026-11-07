const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

// 1. Load environment variables from .env file into process.env
dotenv.config();

// 2. Initialize the Express application
const app = express();

// 3. Global Middleware
app.use(cors()); // Allows frontend (React) to make requests to this backend
app.use(express.json()); // Automatically parses incoming JSON request bodies

//this one shows message on http://localhost:5000
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Expense Tracker API'
  });
});

// 4. Health-check test route (this one shows message on http://localhost:5000/api/health)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Expense Tracker Backend is running!'
  });
});

// 5. Start listening on PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});