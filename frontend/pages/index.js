import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (!mounted || loading) {
    return (
      <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ minHeight: '100vh' }}>
      {/* Navigation */}
      <nav className="navbar">
        <div className="navbar-brand">Satyam's AI</div>
        <div className="navbar-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
          <a href="/login" className="btn btn-secondary" style={{ padding: '8px 20px' }}>Login</a>
          <a href="/signup" className="btn btn-primary" style={{ padding: '8px 20px' }}>Get Started</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero fade-in">
        <h1>Satyam's AI</h1>
        <p style={{ fontSize: '24px', fontWeight: '600', marginBottom: '30px' }}>
          Extract Quality Business Leads Instantly
        </p>
        <p>
          Powerful AI-powered business lead extraction tool. Search any city and get verified business data including phone numbers, addresses, and more.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="/signup" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '18px' }}>
            Start Free Trial
          </a>
          <a href="/login" className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '18px' }}>
            Sign In
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: '60px 0' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '32px' }}>Why Choose Satyam's AI?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          <div className="card fade-in" style={{ animationDelay: '0.1s' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📍</div>
            <h3 style={{ marginBottom: '12px' }}>Location-Based Search</h3>
            <p style={{ color: 'var(--gray)' }}>
              Search businesses in any city worldwide. Our AI converts city names to precise coordinates automatically.
            </p>
          </div>
          <div className="card fade-in" style={{ animationDelay: '0.2s' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📞</div>
            <h3 style={{ marginBottom: '12px' }}>Verified Phone Numbers</h3>
            <p style={{ color: 'var(--gray)' }}>
              Get only businesses with verified phone numbers. No more invalid contacts or wasted leads.
            </p>
          </div>
          <div className="card fade-in" style={{ animationDelay: '0.3s' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📊</div>
            <h3 style={{ marginBottom: '12px' }}>Export to Excel & CSV</h3>
            <p style={{ color: 'var(--gray)' }}>
              Download your extracted leads in multiple formats. Ready for your CRM or marketing campaigns.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ padding: '60px 0', background: 'var(--white)', borderRadius: '24px', marginBottom: '40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '32px' }}>How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '32px', padding: '0 40px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'var(--gradient)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 'bold',
              margin: '0 auto 16px'
            }}>1</div>
            <h3>Create Account</h3>
            <p style={{ color: 'var(--gray)', marginTop: '8px' }}>Sign up with email or Google</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'var(--gradient)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 'bold',
              margin: '0 auto 16px'
            }}>2</div>
            <h3>Search City & Category</h3>
            <p style={{ color: 'var(--gray)', marginTop: '8px' }}>Enter city and select business type</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'var(--gradient)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 'bold',
              margin: '0 auto 16px'
            }}>3</div>
            <h3>Export Leads</h3>
            <p style={{ color: 'var(--gray)', marginTop: '8px' }}>Download and use your data</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ textAlign: 'center', padding: '60px 0' }} className="fade-in">
        <h2 style={{ marginBottom: '16px' }}>Ready to Get Started?</h2>
        <p style={{ color: 'var(--gray)', marginBottom: '30px', fontSize: '18px' }}>
          Join thousands of users extracting quality leads with Satyam's AI
        </p>
        <a href="/signup" className="btn btn-primary" style={{ padding: '16px 40px', fontSize: '18px' }}>
          Create Free Account
        </a>
        <p style={{ marginTop: '20px', color: 'var(--gray)', fontSize: '14px' }}>
          Start with 10 free tokens • No credit card required
        </p>
      </section>

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '40px 0', borderTop: '1px solid #e5e7eb' }}>
        <p style={{ color: 'var(--gray)' }}>© 2024 Satyam's AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
