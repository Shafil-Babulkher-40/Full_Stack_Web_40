import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, getFinalPrice, getDiscountPercent, onImageError } from '../utils/helpers.js';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const discount = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-img-wrap">
        <img src={product.image} alt={product.name} loading="lazy" onError={onImageError} />
        {discount > 0 && <span className="badge-discount">{discount}% off</span>}
      </Link>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="rating">★ {Number(product.rating).toFixed(1)}</div>
        <div className="price-row">
          <span className="price">{formatPrice(getFinalPrice(product))}</span>
          {discount > 0 && <span className="old-price">{formatPrice(product.price)}</span>}
        </div>
        <p className={outOfStock ? 'stock out' : product.stock < 10 ? 'stock low' : 'stock in'}>
          {outOfStock ? 'Out of stock' : product.stock < 10 ? `Only ${product.stock} left` : 'In stock'}
        </p>
        <div className="card-actions">
          <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm">View Details</Link>
          <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={outOfStock}>
            {added ? 'Added ✓' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
