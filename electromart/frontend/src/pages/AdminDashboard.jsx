import { useCallback, useEffect, useState } from 'react';
import {
  adminLogin, fetchStats, fetchProducts, createProduct, updateProduct, deleteProduct,
  fetchOrders, fetchMessages, fetchUsers, deleteUser, getErrorMessage,
} from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import { categoryNames } from '../data/categories.js';
import { formatPrice } from '../utils/helpers.js';

const emptyProduct = {
  name: '', description: '', price: '', discountPrice: '', category: categoryNames[0],
  brand: '', image: '', rating: '4', stock: '',
};

const formatDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function AdminDashboard() {
  const { user: authUser } = useAuth();
  const [passwordLogin, setPasswordLogin] = useState(!!sessionStorage.getItem('adminToken'));
  // Admin access = demo admin password OR a registered user whose role is "admin"
  const loggedIn = passwordLogin || (!!authUser && authUser.role === 'admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const logout = () => {
    sessionStorage.removeItem('adminToken');
    setPasswordLogin(false);
  };

  // Load everything from the real backend API
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, p, o, m, u] = await Promise.all([fetchStats(), fetchProducts(), fetchOrders(), fetchMessages(), fetchUsers()]);
      setStats(s);
      setProducts(p);
      setOrders(o);
      setMessages(m);
      setUsers(u);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        logout(); // token expired (server restarted)
        setLoginError('Session expired. Please log in again.');
      } else {
        setNotice({ type: 'error', text: getErrorMessage(err) });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loggedIn) loadAll();
  }, [loggedIn, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { token } = await adminLogin(password);
      sessionStorage.setItem('adminToken', token);
      setPassword('');
      setPasswordLogin(true);
    } catch (err) {
      setLoginError(getErrorMessage(err));
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice || '',
      category: p.category, brand: p.brand, image: p.image || '', rating: p.rating, stock: p.stock,
    });
    setTab('form');
    setNotice({ type: '', text: '' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setTab('products');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setNotice({ type: '', text: '' });

    // Basic front-end validation (the backend validates again)
    const problems = [];
    if (form.name.trim().length < 2) problems.push('Name is required');
    if (!form.description.trim()) problems.push('Description is required');
    if (!form.price || Number(form.price) <= 0) problems.push('Price must be greater than 0');
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) problems.push('Discount price must be less than price');
    if (!form.brand.trim()) problems.push('Brand is required');
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) problems.push('Stock must be a whole number');
    if (problems.length) return setNotice({ type: 'error', text: problems.join('. ') });

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, form);
        setNotice({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await createProduct(form);
        setNotice({ type: 'success', text: 'Product added successfully.' });
      }
      setEditingId(null);
      setForm(emptyProduct);
      setTab('products');
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(p._id);
      setNotice({ type: 'success', text: 'Product deleted.' });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: getErrorMessage(err) });
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete user "${u.name}" (${u.email})? This cannot be undone.`)) return;
    try {
      await deleteUser(u._id);
      setNotice({ type: 'success', text: 'User deleted.' });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: getErrorMessage(err) });
    }
  };

  // ---------- Login screen ----------
  if (!loggedIn) {
    return (
      <div className="container page">
        <form className="form-box login-box" onSubmit={handleLogin}>
          <h1>Admin login</h1>
          <p className="muted small">
            Demo login for a learning project. The password is set in backend/.env (ADMIN_PASSWORD).
            It is not real security: do not reuse it for production.
          </p>
          <div className="form-group">
            <label htmlFor="password">Admin password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {loginError && <p className="alert alert-error">{loginError}</p>}
          <button className="btn btn-primary" type="submit">Log in</button>
        </form>
      </div>
    );
  }

  const tabs = [
    ['overview', 'Overview'], ['products', 'Products'], ['form', editingId ? 'Edit product' : 'Add product'],
    ['orders', 'Orders'], ['messages', 'Messages'], ['users', 'Users'],
  ];

  return (
    <div className="container page">
      <div className="section-head">
        <h1>Admin dashboard</h1>
        {passwordLogin && <button className="btn btn-outline btn-sm" onClick={logout}>Log out</button>}
      </div>

      <div className="tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'tab active' : 'tab'} onClick={() => { setTab(key); setNotice({ type: '', text: '' }); }}>
            {label}
          </button>
        ))}
      </div>

      {notice.text && <p className={`alert alert-${notice.type}`}>{notice.text}</p>}
      {loading && <Loader text="Loading data..." />}

      {!loading && tab === 'overview' && stats && (
        <div className="stat-grid">
          <div className="stat"><span>{stats.products}</span>Total products</div>
          <div className="stat"><span>{stats.orders}</span>Total orders</div>
          <div className="stat"><span>{stats.messages}</span>Contact messages</div>
          <div className="stat"><span>{formatPrice(stats.revenue)}</span>Order value (demo)</div>
        </div>
      )}

      {!loading && tab === 'products' && (
        <>
          <button className="btn btn-primary btn-sm" onClick={() => { setEditingId(null); setForm(emptyProduct); setTab('form'); }}>+ Add new product</button>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Discount</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.length === 0 && <tr><td colSpan="6">No products found.</td></tr>}
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>{p.discountPrice > 0 ? formatPrice(p.discountPrice) : '-'}</td>
                    <td>{p.stock}</td>
                    <td className="actions">
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!loading && tab === 'form' && (
        <form className="form-box" onSubmit={handleSave} noValidate>
          <h2>{editingId ? 'Edit product' : 'Add a new product'}</h2>
          <div className="form-group"><label htmlFor="name">Name</label><input id="name" name="name" value={form.name} onChange={handleChange} /></div>
          <div className="form-group"><label htmlFor="description">Description</label><textarea id="description" name="description" rows="3" value={form.description} onChange={handleChange} /></div>
          <div className="form-row three">
            <div className="form-group"><label htmlFor="price">Price (₹)</label><input id="price" name="price" type="number" min="1" value={form.price} onChange={handleChange} /></div>
            <div className="form-group"><label htmlFor="discountPrice">Discount price (₹, optional)</label><input id="discountPrice" name="discountPrice" type="number" min="0" value={form.discountPrice} onChange={handleChange} /></div>
            <div className="form-group"><label htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} /></div>
          </div>
          <div className="form-row three">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {categoryNames.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group"><label htmlFor="brand">Brand</label><input id="brand" name="brand" value={form.brand} onChange={handleChange} /></div>
            <div className="form-group"><label htmlFor="rating">Rating (0 to 5)</label><input id="rating" name="rating" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={handleChange} /></div>
          </div>
          <div className="form-group"><label htmlFor="image">Image URL</label><input id="image" name="image" value={form.image} onChange={handleChange} placeholder="https://..." /></div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}</button>
            <button className="btn btn-outline" type="button" onClick={cancelEdit}>Cancel</button>
          </div>
        </form>
      )}

      {!loading && tab === 'orders' && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Customer</th><th>Contact</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan="6">No orders yet.</td></tr>}
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.customerName}<br /><span className="muted small">{o.city}, {o.state} {o.pincode}</span></td>
                  <td>{o.email}<br /><span className="muted small">{o.phone}</span></td>
                  <td>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>
                  <td>{formatPrice(o.totalAmount)}</td>
                  <td>{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'users' && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Registered</th><th>Actions</th></tr></thead>
            <tbody>
              {users.length === 0 && <tr><td colSpan="5">No registered users yet.</td></tr>}
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="actions">
                    {authUser && authUser._id === u._id
                      ? <span className="muted small">You</span>
                      : <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'messages' && (
        <div className="message-list">
          {messages.length === 0 && <p className="empty">No messages yet.</p>}
          {messages.map((m) => (
            <div className="message-card" key={m._id}>
              <div className="message-top"><strong>{m.subject}</strong><span className="muted small">{formatDate(m.createdAt)}</span></div>
              <p>{m.message}</p>
              <p className="muted small">{m.name} · {m.email} · {m.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
