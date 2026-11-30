import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container page empty">
      <div className="nf-code">404</div>
      <h1>This circuit is dead</h1>
      <p>The page you are looking for does not exist or has been moved.</p>
      <Link to="/" className="btn btn-primary btn-lg">Back to Home</Link>
    </div>
  );
}
