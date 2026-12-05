import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="empty-results">
      <h1 className="page-title">404</h1>
      <p className="page-subtitle">That page doesn’t exist.</p>
      <Link to="/" className="link mt-4">Go home</Link>
    </div>
  );
}
