import { useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Link } from 'react-router-dom';

export default function Orders() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/orders');
    setOrders(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h3>Orders</h3>
          <small>Signed in as {user.name} ({user.role})</small>
        </div>
        <div>
          {user.role === 'EMPLOYEE' && <Link to="/orders/new">+ New Order</Link>} &nbsp;|&nbsp;
          {user.role === 'EMPLOYER' && <Link to="/settings">Commission Settings</Link>} &nbsp;|&nbsp;
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {loading ? <p>Loading...</p> : (
        <table width="100%" border="1" cellPadding="8" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Employee</th>
              <th>Sales Amount</th>
              <th>Commission %</th>
              <th>Commission Amount</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>{o.order_number}</td>
                <td>{o.employee_name}</td>
                <td>₹ {Number(o.sales_amount).toFixed(2)}</td>
                <td>{Number(o.commission_percentage).toFixed(2)}%</td>
                <td>₹ {Number(o.commission_amount).toFixed(2)}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
