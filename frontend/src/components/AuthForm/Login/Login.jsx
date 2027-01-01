import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API, { login, demoLogin } from "../../../services/auth";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      await login(form.email, form.password);
      setMsg("Login successful! Redirecting...");
      setTimeout(() => navigate("/home"), 100);
    } catch (err) {
      setMsg("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    setMsg("");

    try {
      await demoLogin();
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) setMsg("Too many demo requests from your network. Please try again in a while.");
      else if (status === 503) setMsg("The demo is busy right now. Please try again shortly.");
      else setMsg("Could not start the demo. Please try again in a moment.");
      setLoading(false);
      return;
    }

    try {
      await API.get("me/");
      navigate("/home");
    } catch (err) {
      setMsg("Your browser blocked the login cookie. Open the site in Chrome, or allow cross-site cookies for it, then try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <div className="login-box">
        <h2>
          Welcome <span>Back</span>
        </h2>
        <p className="login-sub">Continue your career journey</p>

        <form onSubmit={handleSubmit} autoComplete="off">
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            autoComplete="off"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
          />

          <button type="submit" className="login-btn" disabled={loading}>
            Login
          </button>

          <button type="button" className="demo-btn" onClick={handleDemo} disabled={loading}>
            Try the demo (no signup)
          </button>
          <p className="login-hint">
            Instant access with sample data. The first load can take up to a minute while the server wakes up.
          </p>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate("/register")}
          >
            Register Instead
          </button>

          <Link to="/forgot-password">Forgot Password?</Link>
        </form>

        {msg && <p className="login-msg">{msg}</p>}
      </div>

      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}
    </div>
  );
}