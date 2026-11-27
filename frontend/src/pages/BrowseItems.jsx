import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Calendar, User as UserIcon, Tag, HandHeart, X, Image as ImageIcon, CheckCircle } from 'lucide-react';
import api, { API_ORIGIN } from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Electronics', 'Documents', 'Accessories', 'Keys', 'Clothing', 'Other'];

const BrowseItems = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('All');

  // Claim modal state
  const [claimItem, setClaimItem] = useState(null);
  const [claimMessage, setClaimMessage] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (type !== 'All') params.type = type;
      if (category !== 'All') params.category = category;
      if (location.trim()) params.location = location.trim();
      if (status !== 'All') params.status = status;

      const res = await api.get('/items', { params });
      setItems(res.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  }, [search, type, category, location, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const handleResetFilters = () => {
    setSearch('');
    setType('All');
    setCategory('All');
    setLocation('');
    setStatus('All');
  };

  const openClaimModal = (item) => {
    setClaimItem(item);
    setClaimMessage('');
    setClaimError('');
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setClaimError('');

    if (claimMessage.trim().length < 5) {
      setClaimError('Please provide at least 5 characters describing why this item is yours.');
      return;
    }

    setSubmittingClaim(true);
    try {
      await api.post('/claims', {
        itemId: claimItem._id,
        message: claimMessage.trim(),
      });
      setClaimSuccess(`Claim submitted for "${claimItem.title}". The reporter will review it shortly.`);
      setClaimItem(null);
      setClaimMessage('');
    } catch (err) {
      setClaimError(err.response?.data?.message || 'Failed to submit claim.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Browse &amp; Search Items</h1>
          <p className="subtitle">Search reported lost and found items or submit a claim on a found item.</p>
        </div>
      </div>

      {claimSuccess && (
        <div className="alert alert-success">
          <CheckCircle size={18} />
          <span>{claimSuccess}</span>
          <button className="alert-close" onClick={() => setClaimSuccess('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
            <option value="All">All Types</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>

          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Filter by location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
          />

          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button type="button" className="btn btn-ghost" onClick={handleResetFilters}>
            Reset
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="items-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="item-card skeleton-item" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <Search size={40} />
          <h3>No matching items found</h3>
          <p>Try adjusting your search keywords or clearing some filters.</p>
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => {
            const reporterId = item.reportedBy?._id || item.reportedBy?.id;
            const isOwner = reporterId === user?.id || reporterId === user?._id;
            const canClaim = item.type === 'Found' && item.status === 'Active' && !isOwner;

            return (
              <article key={item._id} className="item-card">
                <div className="item-image-wrap">
                  {item.image ? (
                    <img
                      src={`${API_ORIGIN}${item.image}`}
                      alt={item.title}
                      className="item-image"
                    />
                  ) : (
                    <div className="item-placeholder">
                      <ImageIcon size={32} />
                      <span>No Image</span>
                    </div>
                  )}
                  <div className="item-badges">
                    <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
                    <span className={`badge badge-${item.status.toLowerCase()}`}>{item.status}</span>
                  </div>
                </div>

                <div className="item-body">
                  <h3 className="item-title">{item.title}</h3>
                  <p className="item-desc">{item.description}</p>

                  <div className="item-meta">
                    <span>
                      <Tag size={14} /> {item.category}
                    </span>
                    <span>
                      <MapPin size={14} /> {item.location}
                    </span>
                    <span>
                      <Calendar size={14} /> {new Date(item.date).toLocaleDateString()}
                    </span>
                    <span>
                      <UserIcon size={14} /> {item.reportedBy?.name || 'Unknown'}
                    </span>
                  </div>

                  {canClaim && (
                    <button
                      className="btn btn-primary btn-full btn-sm"
                      onClick={() => openClaimModal(item)}
                    >
                      <HandHeart size={16} />
                      <span>Claim Item</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {claimItem && (
        <div className="modal-backdrop" onClick={() => setClaimItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Claim Found Item</h2>
              <button className="icon-btn" onClick={() => setClaimItem(null)}>
                <X size={20} />
              </button>
            </div>
            <p className="modal-sub">
              Submitting claim for <strong>{claimItem.title}</strong> (reported by{' '}
              {claimItem.reportedBy?.name}).
            </p>

            {claimError && <div className="alert alert-error">{claimError}</div>}

            <form onSubmit={handleClaimSubmit} className="form">
              <div className="form-group">
                <label htmlFor="claimMessage">Verification Details / Message</label>
                <textarea
                  id="claimMessage"
                  rows={4}
                  value={claimMessage}
                  onChange={(e) => setClaimMessage(e.target.value)}
                  placeholder="Describe unique identifiers, serial numbers, or where you lost it to verify ownership..."
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setClaimItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingClaim}>
                  {submittingClaim ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseItems;
