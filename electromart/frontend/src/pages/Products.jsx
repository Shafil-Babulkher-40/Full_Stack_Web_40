import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, getErrorMessage } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import { categoryNames } from '../data/categories.js';
import { getFinalPrice } from '../utils/helpers.js';

const priceRanges = [
  { value: 'all', label: 'All prices', test: () => true },
  { value: 'u500', label: 'Under ₹500', test: (p) => p < 500 },
  { value: '500-2000', label: '₹500 - ₹2,000', test: (p) => p >= 500 && p <= 2000 },
  { value: '2000-5000', label: '₹2,000 - ₹5,000', test: (p) => p > 2000 && p <= 5000 },
  { value: 'o5000', label: 'Above ₹5,000', test: (p) => p > 5000 },
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [sort, setSort] = useState('none');

  // Load all products from the Express + MongoDB backend
  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Search and category live in the URL so the navbar search and Categories page can set them
  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const clearFilters = () => {
    setParams({});
    setPriceRange('all');
    setSort('none');
  };

  const range = priceRanges.find((r) => r.value === priceRange);
  let visible = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || p.category === category) &&
      range.test(getFinalPrice(p))
  );
  if (sort === 'low') visible = [...visible].sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
  if (sort === 'high') visible = [...visible].sort((a, b) => getFinalPrice(b) - getFinalPrice(a));

  return (
    <div className="container page">
      <h1>{category === 'All' ? 'All products' : category}</h1>

      <div className="filters">
        <input
          type="search"
          placeholder="Search by product name"
          value={search}
          onChange={(e) => updateParam('search', e.target.value)}
          aria-label="Search products"
        />
        <select value={category} onChange={(e) => updateParam('category', e.target.value)} aria-label="Filter by category">
          <option value="All">All categories</option>
          {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)} aria-label="Filter by price">
          {priceRanges.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
          <option value="none">Sort: Newest</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      {loading && <Loader text="Loading products..." />}
      {error && <p className="alert alert-error">{error}</p>}

      {!loading && !error && (
        <>
          <p className="muted">{visible.length} product{visible.length === 1 ? '' : 's'} found</p>
          {visible.length === 0 ? (
            <div className="empty">
              <p>No products match your search. Try a different name, category or price range.</p>
              <button className="btn btn-outline" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="product-grid">
              {visible.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
