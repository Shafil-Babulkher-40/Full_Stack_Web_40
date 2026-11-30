import { Link } from 'react-router-dom';

const services = [
  'Home and shop wiring material',
  'Bulk orders for electricians and contractors',
  'Product advice on cable size and breaker rating',
  'Doorstep delivery across India',
];

export default function About() {
  return (
    <div className="container page">
      <h1>About ElectroMart</h1>
      <p className="lead">
        ElectroMart started with a simple idea: buying electrical material should be as easy as
        ordering anything else online, without worrying about fake brands. We supply homes, shops
        and workshops with genuine products and honest prices.
      </p>

      <div className="two-col">
        <div className="info-box">
          <h2>Our mission</h2>
          <p>To make safe, genuine electrical products easy to find and affordable for everyone.</p>
        </div>
        <div className="info-box">
          <h2>Our vision</h2>
          <p>To be the most trusted online store for electrical needs in India.</p>
        </div>
      </div>

      <h2>Our services</h2>
      <ul className="tick-list">
        {services.map((s) => <li key={s}>{s}</li>)}
      </ul>

      <h2>Why choose ElectroMart?</h2>
      <p>
        We list the brand, rating and stock of every product clearly, show the real discounted
        price, and keep our catalogue focused on items that electricians actually use.
      </p>

      <h2>Quality assurance</h2>
      <p>
        Every product is bought from the brand or an authorised distributor. We prefer ISI marked
        wires and breakers, and we check packaging before dispatch.
      </p>

      <h2>Customer satisfaction</h2>
      <p>
        If an item is wrong or faulty, you can return it within 7 days. Our support team answers
        questions about ratings, sizes and compatibility before you buy.
      </p>

      <p className="muted small">This is a demo store created for a Full Stack Web Development lab project.</p>
      <Link to="/products" className="btn btn-primary">Start shopping</Link>
    </div>
  );
}
