import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, onImageError } from '../utils/helpers.js';

export default function Cart() {
  const { items, increaseQty, decreaseQty, removeFromCart, clearCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container page empty">
        <h1>Your cart is empty</h1>
        <p>Add a few products and they will show up here.</p>
        <Link to="/products" className="btn btn-primary">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>Shopping cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item._id}>
              <img src={item.image} alt={item.name} onError={onImageError} />
              <div className="cart-info">
                <Link to={`/products/${item._id}`}><strong>{item.name}</strong></Link>
                <span className="muted">{formatPrice(item.price)} each</span>
                <button className="link-btn" onClick={() => removeFromCart(item._id)}>Remove</button>
              </div>
              <div className="qty-control">
                <button onClick={() => decreaseQty(item._id)} disabled={item.quantity <= 1} aria-label="Decrease quantity">−</button>
                <span>{item.quantity}</span>
                <button onClick={() => increaseQty(item._id)} disabled={item.quantity >= item.stock} aria-label="Increase quantity">+</button>
              </div>
              <div className="cart-line-total">{formatPrice(item.price * item.quantity)}</div>
            </div>
          ))}
          <button className="link-btn" onClick={clearCart}>Clear cart</button>
        </div>

        <aside className="summary-box">
          <h2>Order summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>Free</span></div>
          <div className="summary-row total"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
          <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
        </aside>
      </div>
    </div>
  );
}
