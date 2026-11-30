import { Link } from 'react-router-dom';
import { categories } from '../data/categories.js';
import { onImageError } from '../utils/helpers.js';

export default function Categories() {
  return (
    <div className="container page">
      <h1>Shop by category</h1>
      <p className="lead">Pick a category to see only the products in it.</p>
      <div className="category-grid">
        {categories.map((c) => (
          <Link key={c.name} to={`/products?category=${encodeURIComponent(c.name)}`} className="category-card">
            <img src={c.image} alt={c.name} loading="lazy" onError={onImageError} />
            <div className="category-card-body">
              <h3>{c.icon} {c.name}</h3>
              <p>{c.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
