import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { placeOrder, getErrorMessage } from '../services/api.js';
import { formatPrice, emailRegex, phoneRegex, pincodeRegex } from '../utils/helpers.js';

const emptyForm = { customerName: '', email: '', phone: '', address: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (form.customerName.trim().length < 2) e.customerName = 'Enter your full name';
    if (!emailRegex.test(form.email)) e.email = 'Enter a valid email address';
    if (!phoneRegex.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (form.address.trim().length < 5) e.address = 'Enter your full address';
    if (!form.city.trim()) e.city = 'Enter your city';
    if (!form.state.trim()) e.state = 'Enter your state';
    if (!pincodeRegex.test(form.pincode)) e.pincode = 'Enter a valid 6-digit pincode';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const saved = await placeOrder({
        ...form,
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
      });
      setOrder(saved);
      clearCart();
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <div className="container page empty">
        <h1>Order placed 🎉</h1>
        <p>Thank you, {order.customerName}. Your order total is <strong>{formatPrice(order.totalAmount)}</strong>.</p>
        <p className="muted">Order ID: {order._id}</p>
        <p className="muted small">Demo checkout: no payment was taken and nothing will be delivered.</p>
        <Link to="/products" className="btn btn-primary">Continue shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page empty">
        <h1>Nothing to check out</h1>
        <p>Your cart is empty.</p>
        <Link to="/products" className="btn btn-primary">Browse products</Link>
      </div>
    );
  }

  const field = (name, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} placeholder={placeholder} className={errors[name] ? 'invalid' : ''} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="container page">
      <h1>Checkout</h1>
      <div className="cart-layout">
        <form onSubmit={handleSubmit} noValidate className="form-box">
          <h2>Delivery details</h2>
          {field('customerName', 'Full name')}
          <div className="form-row">
            {field('email', 'Email', 'email')}
            {field('phone', 'Mobile number', 'tel', '10 digits')}
          </div>
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea id="address" name="address" rows="3" value={form.address} onChange={handleChange} className={errors.address ? 'invalid' : ''} />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>
          <div className="form-row three">
            {field('city', 'City')}
            {field('state', 'State')}
            {field('pincode', 'Pincode', 'text', '6 digits')}
          </div>
          {serverError && <p className="alert alert-error">{serverError}</p>}
          <button className="btn btn-primary btn-lg" type="submit" disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place Order'}
          </button>
          <p className="muted small">Demo checkout: payment is not collected (Cash on Delivery demo).</p>
        </form>

        <aside className="summary-box">
          <h2>Order summary</h2>
          {items.map((i) => (
            <div className="summary-row" key={i._id}>
              <span>{i.name} × {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-row total"><span>Total amount</span><span>{formatPrice(subtotal)}</span></div>
        </aside>
      </div>
    </div>
  );
}
