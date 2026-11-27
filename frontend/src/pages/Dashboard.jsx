import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PackageSearch, CheckCircle2, AlertTriangle, Activity, PlusCircle, Search, ClipboardList } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalLost: 0,
    totalFound: 0,
    resolvedItems: 0,
    activeReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/items/stats');
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const metricCards = [
    {
      label: 'Total Lost Items',
      value: stats.totalLost,
      icon: AlertTriangle,
      tone: 'tone-lost',
      sub: 'Reported missing by users',
    },
    {
      label: 'Total Found Items',
      value: stats.totalFound,
      icon: PackageSearch,
      tone: 'tone-found',
      sub: 'Logged as found & waiting',
    },
    {
      label: 'Resolved / Claimed',
      value: stats.resolvedItems,
      icon: CheckCircle2,
      tone: 'tone-resolved',
      sub: 'Successfully reunited',
    },
    {
      label: 'Active Reports',
      value: stats.activeReports,
      icon: Activity,
      tone: 'tone-active',
      sub: 'Currently open cases',
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name}</h1>
          <p className="subtitle">Real-time overview of lost &amp; found activity across the community.</p>
        </div>
        <div className="header-actions">
          <Link to="/report" className="btn btn-primary">
            <PlusCircle size={18} />
            <span>Report Item</span>
          </Link>
          <Link to="/browse" className="btn btn-outline">
            <Search size={18} />
            <span>Browse Items</span>
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="stats-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="stat-card skeleton-card" />
          ))}
        </div>
      ) : (
        <div className="stats-grid">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className={`stat-card ${card.tone}`}>
                <div className="stat-top">
                  <span className="stat-label">{card.label}</span>
                  <span className="stat-icon">
                    <Icon size={20} />
                  </span>
                </div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-sub">{card.sub}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          <Link to="/report" className="action-card">
            <div className="action-icon tone-lost">
              <PlusCircle size={24} />
            </div>
            <div>
              <h3>Report a Lost or Found Item</h3>
              <p>Submit details, location, date, and an optional photo so others can help.</p>
            </div>
          </Link>

          <Link to="/browse" className="action-card">
            <div className="action-icon tone-found">
              <Search size={24} />
            </div>
            <div>
              <h3>Browse &amp; Search Listings</h3>
              <p>Filter by keyword, category, location, or status and claim found items.</p>
            </div>
          </Link>

          <Link to="/my-reports" className="action-card">
            <div className="action-icon tone-active">
              <ClipboardList size={24} />
            </div>
            <div>
              <h3>Manage Reports &amp; Claims</h3>
              <p>Edit your listings, review incoming claim requests, or track your claims.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
