import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cloudfront.net';

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchCustomers() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/customers`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      setError(`Kunde inte hämta kunder: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/customers/${editingId}` : `${API_URL}/customers`;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, city })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }
      resetForm();
      await fetchCustomers();
    } catch (err) {
      setError(`Kunde inte spara kund: ${err.message}`);
    }
  }

  function startEdit(customer) {
    setEditingId(customer.id);
    setName(customer.name);
    setEmail(customer.email);
    setCity(customer.city || '');
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setEmail('');
    setCity('');
  }

  async function handleDelete(id) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/customers/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      await fetchCustomers();
    } catch (err) {
      setError(`Kunde inte ta bort kund: ${err.message}`);
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '2rem auto', fontFamily: 'system-ui, sans-serif', padding: '0 1rem' }}>
      <h1>Kundregister (AWS Fullstack)</h1>
      <p style={{ color: '#555', fontSize: '0.9rem' }}>API: <code>{API_URL}</code></p>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: 6, marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', background: '#f8fafc', padding: '1rem', borderRadius: 8, marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{editingId ? `Redigera kund #${editingId}` : 'Lägg till ny kund'}</h2>
        <input placeholder="Namn *" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '0.5rem' }} />
        <input type="email" placeholder="E-post *" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '0.5rem' }} />
        <input placeholder="Stad" value={city} onChange={(e) => setCity(e.target.value)} style={{ padding: '0.5rem' }} />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" style={{ padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
            {editingId ? 'Spara ändringar' : 'Lägg till kund'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} style={{ padding: '0.5rem 1rem', background: '#64748b', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
              Avbryt
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Laddar kunder...</p>
      ) : customers.length === 0 ? (
        <p>Inga kunder i databasen ännu.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>ID</th>
              <th style={{ padding: '0.5rem' }}>Namn</th>
              <th style={{ padding: '0.5rem' }}>E-post</th>
              <th style={{ padding: '0.5rem' }}>Stad</th>
              <th style={{ padding: '0.5rem' }}>Åtgärder</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '0.5rem' }}>{c.id}</td>
                <td style={{ padding: '0.5rem' }}>{c.name}</td>
                <td style={{ padding: '0.5rem' }}>{c.email}</td>
                <td style={{ padding: '0.5rem' }}>{c.city || '—'}</td>
                <td style={{ padding: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => startEdit(c)} style={{ padding: '0.25rem 0.6rem', cursor: 'pointer' }}>Ändra</button>
                  <button onClick={() => handleDelete(c.id)} style={{ padding: '0.25rem 0.6rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Ta bort</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
