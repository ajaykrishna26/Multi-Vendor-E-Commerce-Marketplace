import React, { useState } from 'react';
import api from '../services/api';

/**
 * StoreCreationForm – a simple glass‑styled form for first‑time vendors.
 * Props:
 *   onSuccess: callback invoked with the created store object after a successful POST.
 */
export default function StoreCreationForm({ onSuccess }) {
  const [storeName, setStoreName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!storeName.trim()) return setError('Store name is required');
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/stores', { name: storeName, owner: window.localStorage.getItem('userId') });
      setSuccess('Store created successfully');
      setStoreName('');
      if (onSuccess) onSuccess(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '30px', maxWidth: '500px', margin: 'auto' }}>
      <h3 style={{ marginBottom: '20px' }}>Create Your Vendor Store</h3>
      {error && <div className="alert-banner alert-error">⚠️ {error}</div>}
      {success && <div className="alert-banner alert-success">✅ {success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="storeName">Store Name</label>
          <input
            type="text"
            id="storeName"
            className="form-input"
            placeholder="My Awesome Store"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="btn-primary"
          style={{ marginTop: '15px' }}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Store'}
        </button>
      </form>
    </div>
  );
}
