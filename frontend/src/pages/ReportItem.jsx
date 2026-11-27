import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, PlusCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = ['Electronics', 'Documents', 'Accessories', 'Keys', 'Clothing', 'Other'];

const ReportItem = () => {
  const navigate = useNavigate();

  const [type, setType] = useState('Lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setPreviewUrl('');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !location.trim() || !date || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('location', location.trim());
      formData.append('date', date);
      formData.append('description', description.trim());
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await api.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate('/my-reports');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container narrow">
      <div className="page-header">
        <div>
          <h1>Report an Item</h1>
          <p className="subtitle">Provide accurate details to help reunite lost items with their owners.</p>
        </div>
      </div>

      <div className="card">
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Report Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={`toggle-btn ${type === 'Lost' ? 'active-lost' : ''}`}
                onClick={() => setType('Lost')}
              >
                Lost Item
              </button>
              <button
                type="button"
                className={`toggle-btn ${type === 'Found' ? 'active-found' : ''}`}
                onClick={() => setType('Found')}
              >
                Found Item
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">Item Title *</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Silver MacBook Pro 14-inch"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
              <label htmlFor="location">Location *</label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Main Library, 2nd Floor"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="date">Date {type === 'Lost' ? 'Lost' : 'Found'} *</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include color, brand, distinguishing marks, or any helpful context..."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Upload Image (Optional, max 5MB)</label>
            <label htmlFor="image" className="file-upload-box">
              <Upload size={20} />
              <span>{imageFile ? imageFile.name : 'Choose a JPG, PNG, GIF, or WebP image'}</span>
              <input
                id="image"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleImageChange}
                hidden
              />
            </label>
            {previewUrl && (
              <div className="image-preview">
                <img src={previewUrl} alt="Selected preview" />
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            <PlusCircle size={18} />
            <span>{submitting ? 'Submitting Report...' : `Submit ${type} Report`}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportItem;
