import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  X,
  PlusCircle,
  Inbox,
} from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = ['Electronics', 'Documents', 'Accessories', 'Keys', 'Clothing', 'Other'];

const MyReportsAndClaims = () => {
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit modal
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // View claims modal
  const [claimsModalItem, setClaimsModalItem] = useState(null);
  const [itemClaims, setItemClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reportsRes, claimsRes] = await Promise.all([
        api.get('/items/my-reports'),
        api.get('/claims/my-claims'),
      ]);
      setMyItems(reportsRes.data.items || []);
      setMyClaims(claimsRes.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your reports and claims.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Resolved' : 'Active';
    try {
      const res = await api.put(`/items/${item._id}`, { status: nextStatus });
      setMyItems((prev) => prev.map((it) => (it._id === item._id ? res.data.item : it)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item and all its claims?')) {
      return;
    }
    try {
      await api.delete(`/items/${itemId}`);
      setMyItems((prev) => prev.filter((it) => it._id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item.');
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      title: item.title,
      description: item.description,
      category: item.category,
      type: item.type,
      location: item.location,
      date: item.date ? item.date.split('T')[0] : '',
      status: item.status,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const res = await api.put(`/items/${editingItem._id}`, editForm);
      setMyItems((prev) => prev.map((it) => (it._id === editingItem._id ? res.data.item : it)));
      setEditingItem(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item.');
    } finally {
      setSavingEdit(false);
    }
  };

  const openClaimsModal = async (item) => {
    setClaimsModalItem(item);
    setLoadingClaims(true);
    try {
      const res = await api.get(`/claims/item/${item._id}`);
      setItemClaims(res.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load claims for this item.');
    } finally {
      setLoadingClaims(false);
    }
  };

  const handleClaimDecision = async (claimId, decision) => {
    try {
      await api.put(`/claims/${claimId}`, { status: decision });
      const res = await api.get(`/claims/item/${claimsModalItem._id}`);
      setItemClaims(res.data.claims || []);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update claim status.');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading your reports &amp; claims...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Reports &amp; Claims</h1>
          <p className="subtitle">Manage items you have reported and track claims you submitted.</p>
        </div>
        <Link to="/report" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Report</span>
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Section 1: My Reported Items */}
      <section className="section-block">
        <h2>My Reported Items ({myItems.length})</h2>

        {myItems.length === 0 ? (
          <div className="empty-state small">
            <Inbox size={32} />
            <p>You haven&apos;t reported any items yet.</p>
          </div>
        ) : (
          <div className="reports-list">
            {myItems.map((item) => (
              <div key={item._id} className="report-row">
                <div className="report-info">
                  <div className="report-title-row">
                    <h3>{item.title}</h3>
                    <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
                    <span className={`badge badge-${item.status.toLowerCase()}`}>{item.status}</span>
                  </div>
                  <p className="report-meta">
                    {item.category} &bull; {item.location} &bull;{' '}
                    {new Date(item.date).toLocaleDateString()}
                  </p>
                  <p className="report-desc">{item.description}</p>
                </div>

                <div className="report-actions">
                  {item.type === 'Found' && (
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => openClaimsModal(item)}
                    >
                      <Eye size={15} />
                      <span>View Claims</span>
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleToggleStatus(item)}
                    title="Toggle Active / Resolved"
                  >
                    <RefreshCw size={15} />
                    <span>{item.status === 'Active' ? 'Mark Resolved' : 'Reopen'}</span>
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEditModal(item)}
                  >
                    <Edit3 size={15} />
                    <span>Edit</span>
                  </button>
                  <button
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => handleDelete(item._id)}
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: My Claim Requests */}
      <section className="section-block">
        <h2>My Claim Requests ({myClaims.length})</h2>

        {myClaims.length === 0 ? (
          <div className="empty-state small">
            <Inbox size={32} />
            <p>You haven&apos;t submitted any claims on found items yet.</p>
          </div>
        ) : (
          <div className="reports-list">
            {myClaims.map((claim) => (
              <div key={claim._id} className="report-row">
                <div className="report-info">
                  <div className="report-title-row">
                    <h3>{claim.itemId?.title || 'Item Deleted'}</h3>
                    <span className={`badge badge-${claim.status.toLowerCase()}`}>
                      {claim.status}
                    </span>
                  </div>
                  {claim.itemId && (
                    <p className="report-meta">
                      {claim.itemId.category} &bull; {claim.itemId.location} &bull; Reported by{' '}
                      {claim.itemId.reportedBy?.name || 'User'}
                    </p>
                  )}
                  <p className="report-desc">
                    <strong>Your message:</strong> {claim.message}
                  </p>
                </div>
                <div className="claim-date">
                  Submitted {new Date(claim.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Reported Item</h2>
              <button className="icon-btn" onClick={() => setEditingItem(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={editForm.type}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                  >
                    <option value="Lost">Lost</option>
                    <option value="Found">Found</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setEditingItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Claims Modal */}
      {claimsModalItem && (
        <div className="modal-backdrop" onClick={() => setClaimsModalItem(null)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Claims for &ldquo;{claimsModalItem.title}&rdquo;</h2>
              <button className="icon-btn" onClick={() => setClaimsModalItem(null)}>
                <X size={20} />
              </button>
            </div>

            {loadingClaims ? (
              <p>Loading claims...</p>
            ) : itemClaims.length === 0 ? (
              <div className="empty-state small">
                <p>No claim requests have been submitted for this item yet.</p>
              </div>
            ) : (
              <div className="claims-modal-list">
                {itemClaims.map((claim) => (
                  <div key={claim._id} className="claim-card">
                    <div className="claim-card-head">
                      <div>
                        <strong>{claim.claimantId?.name}</strong>{' '}
                        <span className="muted">({claim.claimantId?.email})</span>
                      </div>
                      <span className={`badge badge-${claim.status.toLowerCase()}`}>
                        {claim.status}
                      </span>
                    </div>
                    <p className="claim-message">{claim.message}</p>
                    {claim.status === 'Pending' && (
                      <div className="claim-actions">
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleClaimDecision(claim._id, 'Approved')}
                        >
                          <CheckCircle2 size={15} />
                          <span>Approve</span>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleClaimDecision(claim._id, 'Rejected')}
                        >
                          <XCircle size={15} />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReportsAndClaims;
