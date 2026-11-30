import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3 className="logo-text">⚡ ElectroMart</h3>
          <p>Quality electrical products for homes, shops and workshops across India.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All Products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/api-demo">Latest Articles (API demo)</Link>
          <Link to="/admin">Admin</Link>
          <Link to="/orders">All Orders</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>support@electromart.example</p>
          <p>+91 98765 43210</p>
          <p>12, Industrial Estate, Vapi, Gujarat 396195</p>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} ElectroMart. Educational project: no real payments or deliveries.
      </div>
    </footer>
  );
}
