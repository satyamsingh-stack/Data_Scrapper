import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  "restaurant",
  "cafe",
  "hotel",
  "salon",
  "bar",
  "pub",
  "bakery",
  "pharmacy",
  "gym",
  "supermarket"
];

export default function Dashboard() {
  const { user, logout, updateTokens, loading: authLoading } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("restaurant");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tokens, setTokens] = useState(0);
  const [canExtract, setCanExtract] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      setTokens(user.tokens);
      setCanExtract(user.tokens > 0);
    }
  }, [user, authLoading, router]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? `Bearer ${token}` : '';
  };

  const extract = async () => {
    setError("");

    if (!city.trim() || !category.trim()) {
      setError("Please enter a city and choose a category.");
      return;
    }

    if (!canExtract) {
      setError("You are not able to continue extracting since all the tokens are finished.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads/extract", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": getAuthHeaders()
        },
        body: JSON.stringify({ city, category })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Search failed.");
        setResults([]);
      } else {
        setResults(data.results || []);
        setTokens(data.tokens);
        setCanExtract(data.canExtract);
        updateTokens(data.tokens);
      }
    } catch (err) {
      setError("Error extracting leads: " + err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (results.length === 0) {
      setError("No results to export.");
      return;
    }

    let csv = "Business Name,Phone,Address,Latitude,Longitude,Category\n";

    results.forEach((item) => {
      const name = (item.name || "Not Available").replace(/"/g, '""');
      const phone = (item.phone || "Not Available").replace(/"/g, '""');
      const address = (item.address || "Not Available").replace(/"/g, '""');
      const latitude = item.latitude ?? "";
      const longitude = item.longitude ?? "";
      const cat = (item.category || "").replace(/"/g, '""');

      csv += `"${name}","${phone}","${address}","${latitude}","${longitude}","${cat}"\n`;
    });

    const element = document.createElement("a");
    element.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(csv));
    element.setAttribute("download", "extracted_bySatyams_ai.csv");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadExcel = () => {
    if (results.length === 0) {
      setError("No results to export.");
      return;
    }

    const rows = results
      .map(
        (item) => `
        <tr>
          <td>${item.name || "Not Available"}</td>
          <td>${item.phone || "Not Available"}</td>
          <td>${item.address || "Not Available"}</td>
          <td>${item.latitude ?? ""}</td>
          <td>${item.longitude ?? ""}</td>
          <td>${item.category || ""}</td>
        </tr>`
      )
      .join("");

    const table = `
      <table>
        <thead>
          <tr>
            <th>Business Name</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>`;

    const blob = new Blob([table], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "extracted_bySatyams_ai.xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!mounted || authLoading) {
    return (
      <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container" style={{ minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Header */}
      <header style={{ padding: '20px 0', borderBottom: '1px solid #e5e7eb', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Satyam's AI
            </h1>
            <p style={{ color: 'var(--gray)', fontSize: '14px' }}>Extract Quality Business Leads Instantly</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            {/* Token Display */}
            <div className="token-display">
              <span>Remaining Tokens:</span>
              <span style={{ fontSize: '24px' }}>{tokens}</span>
              <span>/ 10</span>
            </div>
            {/* User Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {user.avatar && (
                <img src={user.avatar} alt={user.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
              )}
              <span style={{ fontWeight: '600' }}>{user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Card */}
      <div className="card fade-in" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '20px' }}>Search Business Leads</h2>
        
        {error && <div className="error-message">{error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label style={{ marginBottom: '6px' }}>City</label>
            <input
              placeholder="e.g. Pune, Mumbai, Delhi"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="input"
              disabled={loading || !canExtract}
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label style={{ marginBottom: '6px' }}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="select"
              disabled={loading || !canExtract}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={extract}
          disabled={loading || !canExtract}
          className="btn btn-primary"
          style={{ width: '100%' }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <span className="spinner" style={{ width: '20px', height: '20px' }}></span>
              Searching...
            </span>
          ) : !canExtract ? (
            "No Tokens Remaining"
          ) : (
            "Extract Leads"
          )}
        </button>

        {!canExtract && (
          <p style={{ textAlign: 'center', marginTop: '12px', color: 'var(--danger)', fontWeight: '500' }}>
            You are not able to continue extracting since all the tokens are finished.
          </p>
        )}
      </div>

      {/* Results Section */}
      <div className="card fade-in" style={{ animationDelay: '0.2s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '20px' }}>
            {results.length > 0 ? `Found ${results.length} Results` : "Extraction Results"}
          </h2>
          {results.length > 0 && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={downloadCSV}
                className="btn btn-success"
                style={{ padding: '10px 20px' }}
              >
                Export CSV
              </button>
              <button
                onClick={downloadExcel}
                className="btn btn-primary"
                style={{ padding: '10px 20px' }}
              >
                Export Excel
              </button>
            </div>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{ padding: '14px' }}>Business Name</th>
                <th style={{ padding: '14px' }}>Phone</th>
                <th style={{ padding: '14px' }}>Address</th>
                <th style={{ padding: '14px' }}>Latitude</th>
                <th style={{ padding: '14px' }}>Longitude</th>
                <th style={{ padding: '14px' }}>Category</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--gray)' }}>
                    {loading ? (
                      <div className="loading-overlay">
                        <div className="spinner"></div>
                        <p style={{ marginTop: '16px' }}>Searching for businesses...</p>
                      </div>
                    ) : (
                      "No results yet. Enter a city and category to extract leads."
                    )}
                  </td>
                </tr>
              ) : (
                results.map((item, index) => (
                  <tr key={`${item.name}-${index}`} className="fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
                    <td style={{ padding: '14px', fontWeight: '500' }}>
                      {item.name || "Not Available"}
                    </td>
                    <td style={{ padding: '14px' }}>
                      <a href={`tel:${item.phone}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                        {item.phone || "Not Available"}
                      </a>
                    </td>
                    <td style={{ padding: '14px' }}>
                      {item.address || "Not Available"}
                    </td>
                    <td style={{ padding: '14px', fontFamily: 'monospace' }}>
                      {item.latitude ?? ""}
                    </td>
                    <td style={{ padding: '14px', fontFamily: 'monospace' }}>
                      {item.longitude ?? ""}
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-success" style={{ textTransform: 'capitalize' }}>
                        {item.category || ""}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
