import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, getErrorMessage } from '../services/api.js';
import Loader from '../components/Loader.jsx';
import { formatPrice } from '../utils/helpers.js';

const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Orders() {
  const loggedIn = !!sessionStorage.getItem('adminToken');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(loggedIn);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (!loggedIn) return;
    fetchOrders()
      .then(setOrders)
      .catch((err) => {
        if (err.response && err.response.status === 401) {
          sessionStorage.removeItem('adminToken');
          setError('Session expired. Please log in again from the Admin page.');
        } else {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => setLoading(false));
  }, [loggedIn]);

  if (!loggedIn || error.startsWith('Session expired')) {
    return (
      <div className="container page empty">
        <h1>All orders</h1>
        <p>{error || 'Orders contain customer details, so you need to log in as admin to see them.'}</p>
        <Link to="/admin" className="btn btn-primary">Go to Admin login</Link>
      </div>
    );
  }

  const term = search.trim().toLowerCase();
  const visible = orders.filter(
    (o) =>
      o.customerName.toLowerCase().includes(term) ||
      o.email.toLowerCase().includes(term) ||
      o.phone.includes(term) ||
      o._id.toLowerCase().includes(term)
  );
  const totalValue = visible.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="container page">
      <div className="section-head">
        <h1>All orders</h1>
        <Link to="/admin" className="btn btn-outline btn-sm">Back to dashboard</Link>
      </div>

      <div className="filters one">
        <input type="search" placeholder="Search by name, email, phone or order ID" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search orders" />
      </div>

      {loading && <Loader text="Loading orders..." />}
      {error && <p className="alert alert-error">{error}</p>}

      {!loading && !error && (
        <>
          <p className="muted">{visible.length} order{visible.length === 1 ? '' : 's'} · Total value {formatPrice(totalValue)}</p>
          {visible.length === 0 ? (
            <p className="empty">{orders.length === 0 ? 'No orders have been placed yet.' : 'No orders match your search.'}</p>
          ) : (
            <div className="order-list">
              {visible.map((o) => (
                <div className="order-card" key={o._id}>
                  <div className="order-top">
                    <div>
                      <strong>{o.customerName}</strong>
                      <span className="muted small"> · {formatDate(o.createdAt)}</span>
                      <div className="muted small">Order ID: {o._id}</div>
                    </div>
                    <div className="order-right">
                      <span className="badge-inline">{o.status}</span>
                      <strong>{formatPrice(o.totalAmount)}</strong>
                      <button className="btn btn-outline btn-sm" onClick={() => setOpenId(openId === o._id ? null : o._id)}>
                        {openId === o._id ? 'Hide details' : 'View details'}
                      </button>
                    </div>
                  </div>

                  {openId === o._id && (
                    <div className="order-details">
                      <div>
                        <h4>Delivery</h4>
                        <p>{o.address}<br />{o.city}, {o.state} {o.pincode}</p>
                        <p>{o.email}<br />{o.phone}</p>
                        <p className="muted small">Payment: {o.paymentMethod}</p>
                      </div>
                      <div>
                        <h4>Items</h4>
                        {o.items.map((i, idx) => (
                          <div className="summary-row" key={idx}>
                            <span>{i.name} × {i.quantity}</span>
                            <span>{formatPrice(i.price * i.quantity)}</span>
                          </div>
                        ))}
                        <div className="summary-row total"><span>Total</span><span>{formatPrice(o.totalAmount)}</span></div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
