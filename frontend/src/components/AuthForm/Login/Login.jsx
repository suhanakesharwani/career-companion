import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../../../services/auth";
import "./Login.css";


export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: ""});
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
      console.log(err.response);
      setMsg("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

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

        {/* FULL PAGE LOADER */}
        {loading && (
          <div className="loader-overlay">
            <div className="loader"></div>
          </div>
        )}
      </div>
    </>
  );
}