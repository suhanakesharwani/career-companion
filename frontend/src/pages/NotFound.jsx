import { useNavigate } from "react-router-dom";
import "./NotFound.css";


export default function NotFound() {
  const navigate = useNavigate();

  return (
    <>
      <div className="nf-root">
        <div className="nf-card">
          <div className="nf-code">404</div>
          <div className="nf-title">Page Not Found</div>
          <div className="nf-desc">
            The page you're looking for doesn’t exist or was moved.
          </div>

          <button className="nf-btn" onClick={() => navigate("/")}>
            Go Home →
          </button>
        </div>
      </div>
    </>
  );
}