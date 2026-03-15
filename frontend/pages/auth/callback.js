import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';

export default function AuthCallback() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const { token } = router.query;
    
    if (token) {
      // Store token and fetch user info
      fetch('http://localhost:5000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          login(token, data.user);
          router.push('/dashboard');
        } else {
          setError('Failed to get user information');
        }
      })
      .catch(err => {
        setError('Authentication failed');
      });
    } else if (router.query.error) {
      setError(router.query.error);
    }
  }, [router.query, login, router]);

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        {error ? (
          <div className="card">
            <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>Authentication Failed</h2>
            <p style={{ marginBottom: '20px' }}>{error}</p>
            <a href="/login" className="btn btn-primary">Try Again</a>
          </div>
        ) : (
          <>
            <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
            <p>Completing sign in...</p>
          </>
        )}
      </div>
    </div>
  );
}
