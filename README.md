# AI-Powered Smart Expense Tracker

A full-stack personal finance management application featuring a private, locally hosted **Hybrid RAG (Retrieval-Augmented Generation)** AI Financial Assistant built with **React, Node.js, Express, MongoDB Atlas, Python FastAPI, LangChain, ChromaDB, and Ollama (Llama 3.2)**.

---

## System Architecture

```text
React Frontend (Vite :5173)
       │  REST API + JWT Bearer Auth
       ▼
Node.js + Express Backend (:5000)   [Auth Gatekeeper • CRUD • Aggregation]
   ├──▶ MongoDB Atlas (Users, Transactions, Aggregation Pipelines)
   └──▶ Python FastAPI AI Service (:8000)
           ├──▶ ChromaDB (Local Vector DB with per-user metadata filtering)
           └──▶ Ollama (Local Llama 3.2 LLM + nomic-embed-text embeddings)
```

### Why This Architecture?
- **Separation of Concerns:** Node.js handles low-latency REST I/O, JWT authentication, and MongoDB CRUD/aggregations, while Python FastAPI handles LangChain orchestration, embeddings, and local LLM inference.
- **Zero External AI Costs & Data Privacy:** Both embeddings (`nomic-embed-text`) and inference (`llama3.2`) run 100% locally via Ollama and ChromaDB—user financial data is never sent to third-party LLM APIs.
- **Hybrid RAG + Structured Aggregation:** MongoDB aggregation pipelines compute exact financial totals (`totalIncome`, `totalExpense`, `balance`, `savingsRate`, category sums) and pass them alongside ChromaDB's semantically retrieved transactions into the LangChain prompt, preventing LLM arithmetic hallucinations.
- **Strict Multi-Tenant Isolation:** React never communicates directly with the AI service. Node.js extracts `req.user._id` strictly from verified JWT tokens, enforces MongoDB ownership checks (`{ _id, user: req.user._id }`) to prevent IDOR attacks, and filters ChromaDB vector queries with `filter={"user_id": user_id}`.
- **Graceful Degradation:** Transaction add, edit, and delete operations automatically sync to ChromaDB via non-blocking calls wrapped in error handling—core expense tracking continues uninterrupted even if the AI microservice is offline.

---

## Features

- **Authentication & Security:** User registration, login, logout, salted `bcryptjs` password hashing (10 rounds), 7-day signed JWT tokens, Axios Bearer interceptor, and protected routes on both backend and frontend.
- **Full Transaction CRUD:** Add, edit, and delete income and expense entries with category, date, and description.
- **Server-Side Filtering:** Filter transaction history by transaction type (`income`/`expense`), category, and date range backed by a MongoDB compound index (`{ user: 1, date: -1 }`).
- **Interactive Analytics Dashboard:** Real-time summary cards (Total Income, Total Expenses, Net Balance, Savings Rate) and interactive Recharts visualizations (toggleable Expense/Income Category Pie Chart + Cash Flow Bar Chart).
- **AI Financial Assistant:** Natural-language Q&A over the user's own financial history, one-click quick prompts, manual vector sync, and personalized spending insights & budget suggestions.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), React Router, Axios, Recharts, CSS3 |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), bcryptjs, dotenv, CORS |
| **Database** | MongoDB Atlas (Cloud NoSQL + Aggregation Framework) |
| **AI Service** | Python, FastAPI, Uvicorn, Pydantic, LangChain (LCEL), ChromaDB, Ollama (`llama3.2`, `nomic-embed-text`) |
| **Version Control** | Git & GitHub |

---

## Project Structure

```text
AI-Powered-Smart-Expense-Tracker/
├── .gitignore
├── README.md
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── transactionController.js
│   │   │   └── aiController.js
│   │   ├── middleware/authMiddleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Transaction.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── transactionRoutes.js
│   │   │   └── aiRoutes.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SummaryCards.jsx
│   │   │   ├── SpendingCharts.jsx
│   │   │   ├── TransactionForm.jsx
│   │   │   ├── TransactionList.jsx
│   │   │   └── AiChatWidget.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── ai-service/
    ├── app/
    │   ├── main.py
    │   ├── rag_engine.py
    │   └── llm_chain.py
    └── requirements.txt
```

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return 7-day JWT |
| `GET` | `/api/auth/me` | Protected | Return currently authenticated user profile |

### Transactions (`/api/transactions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/transactions` | Protected | Add a transaction & auto-sync vector to ChromaDB |
| `GET` | `/api/transactions` | Protected | Get user's transactions (`?type=&category=&startDate=&endDate=`) |
| `PUT` | `/api/transactions/:id` | Protected | Update owned transaction & re-sync vector |
| `DELETE` | `/api/transactions/:id` | Protected | Delete owned transaction & remove vector |
| `GET` | `/api/transactions/summary` | Protected | Aggregated income, expense, balance, savings rate & breakdowns |

### AI Assistant (`/api/ai`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/sync` | Protected | Bulk-sync all MongoDB transactions for user into ChromaDB |
| `POST` | `/api/ai/ask` | Protected | Ask a natural-language question using Hybrid RAG |
| `GET` | `/api/ai/insights` | Protected | Generate personalized spending insights & budget suggestions |

---

## Local Setup & Installation

### Prerequisites
- **Node.js** (v18+) & **npm**
- **Python** (3.11 or 3.12)
- **MongoDB Atlas** free cluster (with your IP whitelisted in Network Access)
- **Ollama** installed locally ([ollama.com](https://ollama.com/))

### 1. Clone the Repository & Pull Local AI Models
```bash
git clone [https://github.com/Vamsi-Krishna-Potukuchi/AI-Powered-Smart-Expense-Tracker.git](https://github.com/Vamsi-Krishna-Potukuchi/AI-Powered-Smart-Expense-Tracker.git)
cd AI-Powered-Smart-Expense-Tracker

ollama pull llama3.2
ollama pull nomic-embed-text
```

### 2. Configure & Run Backend (`http://localhost:5000`)
```bash
cd backend
npm install
```
Create a `backend/.env` file (see `backend/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_random_jwt_secret
AI_SERVICE_URL=http://localhost:8000
```
Start the backend server:
```bash
npm run dev
```

### 3. Configure & Run Python AI Service (`http://localhost:8000`)
Open a second terminal:
```bash
cd ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1   # On macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 4. Configure & Run Frontend (`http://localhost:5173`)
Open a third terminal:
```bash
cd frontend
npm install
```
Create a `frontend/.env` file (see `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```
Start the React dev server:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser to register an account and start tracking!

---

## Author
**Vamsi Krishna Potukuchi**  
[GitHub](https://github.com/Vamsi-Krishna-Potukuchi)

