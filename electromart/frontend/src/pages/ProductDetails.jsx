import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchProduct, fetchProducts, getErrorMessage } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import Loader from '../components/Loader.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { formatPrice, getFinalPrice, getDiscountPercent, onImageError } from '../utils/helpers.js';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setQuantity(1);
    setMessage('');
    fetchProduct(id)
      .then(async (data) => {
        setProduct(data);
        const same = await fetchProducts({ category: data.category });
        setRelated(same.filter((p) => p._id !== data._id).slice(0, 4));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Loading product..." />;
  if (error) {
    return (
      <div className="container page">
        <p className="alert alert-error">{error}</p>
        <Link to="/products" className="btn btn-outline">Back to products</Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addToCart(product, quantity);
    setMessage(`${quantity} item${quantity > 1 ? 's' : ''} added to your cart.`);
  };

  return (
    <div className="container page">
      <p className="breadcrumb">
        <Link to="/products">Products</Link> / <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
      </p>

      <div className="details-grid">
        <div className="details-image">
          <img src={product.image} alt={product.name} onError={onImageError} />
        </div>
        <div>
          <h1>{product.name}</h1>
          <p className="muted">Brand: <strong>{product.brand}</strong> &nbsp;|&nbsp; Category: {product.category}</p>
          <div className="rating big">★ {Number(product.rating).toFixed(1)} / 5</div>
          <div className="price-row big">
            <span className="price">{formatPrice(getFinalPrice(product))}</span>
            {discount > 0 && (
              <>
                <span className="old-price">{formatPrice(product.price)}</span>
                <span className="badge-inline">{discount}% off</span>
              </>
            )}
          </div>
          <p className={outOfStock ? 'stock out' : product.stock < 10 ? 'stock low' : 'stock in'}>
            {outOfStock ? 'Out of stock' : `${product.stock} available`}
          </p>
          <p className="description">{product.description}</p>

          {!outOfStock && (
            <div className="qty-row">
              <label htmlFor="qty">Quantity</label>
              <div className="qty-control">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span id="qty">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity">+</button>
              </div>
            </div>
          )}

          <div className="hero-buttons">
            <button className="btn btn-primary btn-lg" onClick={handleAdd} disabled={outOfStock}>Add to Cart</button>
            {message && <button className="btn btn-outline btn-lg" onClick={() => navigate('/cart')}>Go to Cart</button>}
          </div>
          {message && <p className="alert alert-success">{message}</p>}
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <h2>Related products</h2>
          <div className="product-grid">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
