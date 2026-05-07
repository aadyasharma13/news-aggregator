import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { Spinner } from '../components/Loader';

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(new Set(user?.subscriptions || []));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    client.get('/api/sources/categories')
      .then(({ data }) => setCategories(data.categories || data))
      .catch(() => setCategories(['general', 'technology', 'business', 'sports']))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (cat) => {
    setStatus(null);
    setSelected((prev) => {
      const s = new Set(prev);
      s.has(cat) ? s.delete(cat) : s.add(cat);
      return s;
    });
  };

  const save = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const current = new Set(user?.subscriptions || []);
      const toSub = [...selected].filter((c) => !current.has(c));
      const toUnsub = [...current].filter((c) => !selected.has(c));
      await Promise.all([
        ...toSub.map((c) => client.post('/api/sources/subscribe', { category: c })),
        ...toUnsub.map((c) => client.post('/api/sources/unsubscribe', { category: c })),
      ]);
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Topics</h1>
        <p className="page-subtitle">Choose the categories that appear in your personalized feed</p>
      </div>

      <div className="subs-card">
        {status === 'saved' && (
          <div className="form-success" style={{ marginBottom: '1rem' }}>
            Preferences saved. Your feed is up to date.
          </div>
        )}
        {status === 'error' && (
          <div className="form-error" style={{ marginBottom: '1rem' }}>
            Could not save preferences. Please try again.
          </div>
        )}

        <div className="subs-grid">
          {categories.map((cat) => {
            const isSelected = selected.has(cat);
            return (
              <label
                key={cat}
                className={`sub-item ${isSelected ? 'selected' : ''}`}
                onClick={() => toggle(cat)}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggle(cat)}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="sub-item-label">
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </span>
              </label>
            );
          })}
        </div>

        <div className="subs-actions">
          <button className="btn-save" onClick={save} disabled={saving}>
            {saving && <span className="btn-spinner" />}
            {saving ? 'Saving...' : 'Save preferences'}
          </button>
          {selected.size > 0 && (
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-subtle)' }}>
              {selected.size} topic{selected.size !== 1 ? 's' : ''} selected
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
