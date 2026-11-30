import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts, getErrorMessage } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import { categories } from '../data/categories.js';
import { emailRegex, formatPrice, getFinalPrice, onImageError } from '../utils/helpers.js';

const testimonials = [
  { name: 'Rakesh Patel', role: 'Electrician, Surat', text: 'Genuine Polycab wire and fast delivery. I now order all my site material here.' },
  { name: 'Neha Shah', role: 'Home owner, Vapi', text: 'The MCB and RCCB set arrived well packed and my electrician approved the quality.' },
  { name: 'Imran Khan', role: 'Shop owner, Valsad', text: 'Good prices on LED battens. Support answered my questions on the same day.' },
];

const reasons = [
  { icon: '✅', title: 'Genuine brands', text: 'Products come only from authorised brand suppliers.' },
  { icon: '🚚', title: 'Quick dispatch', text: 'Orders are packed within 24 hours.' },
  { icon: '↩️', title: '7 day returns', text: 'Wrong or faulty item? Return it without fuss.' },
  { icon: '📞', title: 'Expert help', text: 'Ask our team which rating or size you need.' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [newsMsg, setNewsMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const featured = products.slice(0, 4);
  const bestSelling = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const heroProduct = products.find((p) => p.discountPrice > 0) || products[0];

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!emailRegex.test(email)) {
      setNewsMsg({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    // Front-end demo only: the email is not stored anywhere
    setNewsMsg({ type: 'success', text: 'Thanks! (Demo only: your email was not saved.)' });
    setEmail('');
  };

  const renderProducts = (list) => {
    if (loading) return <Loader text="Loading products..." />;
    if (error) return <p className="alert alert-error">{error}</p>;
    if (list.length === 0) return <p className="empty">No products yet. Run <code>npm run seed</code> in the backend folder.</p>;
    return <div className="product-grid">{list.map((p) => <ProductCard key={p._id} product={p} />)}</div>;
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>Power Your World with Quality Electrical Products</h1>
            <p>
              Wires, switches, breakers, fans and lights from trusted brands. Everything for a safe
              and well-lit home, delivered across India.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-lg">Shop Now</Link>
              <Link to="/categories" className="btn btn-light btn-lg">Browse Categories</Link>
            </div>
          </div>
          {heroProduct && (
            <Link to={`/products/${heroProduct._id}`} className="hero-card">
              <img src={heroProduct.image} alt={heroProduct.name} onError={onImageError} />
              <div>
                <strong>{heroProduct.name}</strong>
                <span>Now {formatPrice(getFinalPrice(heroProduct))}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>Featured products</h2>
          <Link to="/products" className="link-more">View all products</Link>
        </div>
        {renderProducts(featured)}
      </section>

      <section className="section section-grey">
        <div className="container">
          <h2>Popular categories</h2>
          <div className="category-strip">
            {categories.slice(0, 6).map((c) => (
              <Link key={c.name} to={`/products?category=${encodeURIComponent(c.name)}`} className="category-chip">
                <span className="chip-icon">{c.icon}</span>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>Best-selling products</h2>
        </div>
        {renderProducts(bestSelling)}
      </section>

      <section className="offer-banner">
        <div className="container offer-inner">
          <div>
            <h2>Save up to 25% on LED lighting and fans</h2>
            <p>Discounted prices are already applied on the product cards. No coupon needed.</p>
          </div>
          <Link to="/products?category=LED%20Lights" className="btn btn-primary btn-lg">See LED deals</Link>
        </div>
      </section>

      <section className="section container">
        <h2>Why choose ElectroMart</h2>
        <div className="reason-grid">
          {reasons.map((r) => (
            <div className="reason" key={r.title}>
              <span className="reason-icon">{r.icon}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-grey">
        <div className="container">
          <h2>What customers say</h2>
          <div className="testimonial-grid">
            {testimonials.map((t) => (
              <blockquote className="testimonial" key={t.name}>
                <p>“{t.text}”</p>
                <footer><strong>{t.name}</strong>, {t.role}</footer>
              </blockquote>
            ))}
          </div>
          <p className="muted small">Sample testimonials for this demo project.</p>
        </div>
      </section>

      <section className="newsletter">
        <div className="container newsletter-inner">
          <div>
            <h2>Get offers in your inbox</h2>
            <p>New arrivals and discount alerts, once a week.</p>
          </div>
          <form onSubmit={handleNewsletter} noValidate>
            <div className="newsletter-row">
              <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
              <button className="btn btn-primary" type="submit">Subscribe</button>
            </div>
            {newsMsg.text && <p className={`news-msg ${newsMsg.type}`}>{newsMsg.text}</p>}
          </form>
        </div>
      </section>
    </>
  );
}
