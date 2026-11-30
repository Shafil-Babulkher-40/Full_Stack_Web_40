export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader" role="status">
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  );
}
