import { useState } from 'react';
import api from '../api.js';
import { useNavigate } from 'react-router-dom';

export default function NewOrder() {
  const nav = useNavigate();
  const [order_number, setOrderNumber] = useState('');
  const [sales_amount, setSalesAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/orders', { order_number, sales_amount: Number(sales_amount), notes });
      nav('/');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not create order');
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '30px auto' }}>
      <h3>New Order</h3>
      <form onSubmit={onSubmit}>
        <label>Order Number</label>
        <input value={order_number} onChange={e => setOrderNumber(e.target.value)} required />
        <label>Sales Amount</label>
        <input value={sales_amount} onChange={e => setSalesAmount(e.target.value)} type="number" min="0" step="0.01" required />
        <label>Notes (optional)</label>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={500} />
        <button type="submit">Save</button>
        {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      </form>
    </div>
  );
}
