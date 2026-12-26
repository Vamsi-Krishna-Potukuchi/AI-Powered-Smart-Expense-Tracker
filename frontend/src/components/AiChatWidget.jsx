import { useState } from 'react';
import api from '../api/axios';

const QUICK_PROMPTS = [
  'What is my total income, expenses, and savings rate?',
  'Which category am I spending the most on?',
  'How much have I spent on Food?'
];

function AiChatWidget() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am your private AI Financial Assistant powered by local Llama 3.2 + RAG. Ask me anything about your expenses, or click "Get Insights" for budget advice.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const sendQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/ask', { question: trimmed });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.data.answer }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err.response?.data?.message ||
            'Could not reach the AI service. Make sure Ollama and FastAPI (port 8000) are running.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleGetInsights = async () => {
    if (loading) return;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: 'Generate my personalized spending insights & budget tips.' }
    ]);
    setLoading(true);

    try {
      const res = await api.get('/ai/insights');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.data.insights }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Failed to generate insights.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await api.post('/ai/sync');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Synced ${res.data.syncedCount} transaction(s) to your private AI knowledge base.`
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Sync failed. Make sure the Python AI service is running.' }
      ]);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="card ai-card">
      <div className="ai-header">
        <div>
          <h3 className="card-title" style={{ marginBottom: '2px' }}>
            AI Financial Assistant
          </h3>
          <span className="ai-subtitle">Private RAG • ChromaDB + Local Llama 3.2</span>
        </div>
        <div className="ai-header-actions">
          <button
            type="button"
            onClick={handleSync}
            className="btn-secondary"
            disabled={syncing || loading}
          >
            {syncing ? 'Syncing...' : 'Sync Records'}
          </button>
          <button
            type="button"
            onClick={handleGetInsights}
            className="btn-insights"
            disabled={loading}
          >
            ✨ Get Insights
          </button>
        </div>
      </div>

      {/* One-Click Quick Prompts */}
      <div className="quick-prompts">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            className="prompt-chip"
            onClick={() => sendQuestion(q)}
            disabled={loading}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="chat-box">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-bubble ${msg.role}`}>
            {msg.text}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble assistant thinking">
            Analyzing your transactions with Llama 3.2...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="chat-input-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your spending, categories, or savings..."
          disabled={loading}
        />
        <button
          type="submit"
          className="btn-primary"
          style={{ width: 'auto', padding: '10px 22px' }}
          disabled={loading || !input.trim()}
        >
          Ask
        </button>
      </form>
    </div>
  );
}

export default AiChatWidget;