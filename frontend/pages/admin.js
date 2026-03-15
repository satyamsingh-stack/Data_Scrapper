import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [tokens, setTokens] = useState('');
  const [add, setAdd] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!email && !userId) {
      setError('Provide email or userId');
      return;
    }

    if (!tokens && !add) {
      setError('Provide tokens or add');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: email || undefined,
        userId: userId || undefined,
        tokens: tokens ? Number(tokens) : undefined,
        add: add ? Number(add) : undefined
      };

      const res = await fetch('/api/admin/tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update tokens');
      }

      setMessage(`Updated ${data.user.email} to ${data.user.tokens} tokens`);
      setTokens('');
      setAdd('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="container" style={{ minHeight: '100vh', padding: '40px 20px' }}>
      <div className="card fade-in" style={{ maxWidth: '520px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '8px' }}>Admin Panel</h1>
        <p style={{ color: 'var(--gray)', marginTop: 0 }}>
          Update user token balances.
        </p>

        <form onSubmit={handleUpdate}>
          <div className="input-group">
            <label>User Email</label>
            <input
              type="email"
              className="input"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>User ID (optional)</label>
            <input
              type="text"
              className="input"
              placeholder="user_123..."
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Set Tokens (absolute)</label>
            <input
              type="number"
              className="input"
              placeholder="100"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Add Tokens (increment)</label>
            <input
              type="number"
              className="input"
              placeholder="20"
              value={add}
              onChange={(e) => setAdd(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Updating...' : 'Update Tokens'}
          </button>
        </form>

        <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', marginTop: '12px' }}>
          Logout
        </button>
      </div>
    </div>
  );
}
