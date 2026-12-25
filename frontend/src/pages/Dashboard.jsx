import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />
      <main className="dashboard-container">
        <h2>Welcome, {user?.name}</h2>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>
          Your summary cards, transactions, charts, and AI assistant are up next!
        </p>
      </main>
    </div>
  );
}

export default Dashboard;