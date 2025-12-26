import { useEffect, useState } from 'react';
import api from '../api.js';

export default function Settings() {
  const [pct, setPct] = useState('');
  const [current, setCurrent] = useState(null);
  const [msg, setMsg] = useState('');

  async function load() {
    const { data } = await api.get('/settings/commission');
    setCurrent(data);
    setPct(data?.commission_percentage ?? 0);
  }

  async function save() {
    setMsg('');
    try {
      await api.put('/settings/commission', { commission_percentage: Number(pct) });
      setMsg('Saved');
      await load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save');
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div style={{ maxWidth: 420, margin: '30px auto' }}>
      <h3>Commission Setting</h3>
      <p>Current: {current ? `${current.commission_percentage}% (updated ${new Date(current.updated_at).toLocaleString()})` : 'None'}</p>
      <label>New Percentage</label>
      <input type="number" min="0" max="100" step="0.01" value={pct} onChange={e => setPct(e.target.value)} />
      <button onClick={save}>Update</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}
