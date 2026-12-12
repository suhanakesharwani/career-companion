import { useState } from "react";
import { register } from "../../../services/auth";
import { useNavigate } from "react-router-dom";
import "./Register.css";


export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword:""
  });

;
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    console.log("SUBMIT BUTTON CLICKED");
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setMsg("Passwords do not match!");
      return;
    }

    setLoading(true);
    setMsg("");

    try {


      await register(form.username, form.email, form.password);
      setMsg("Registered successfully!");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      const data = err.response?.data;

      if (data) {
        const firstKey = Object.keys(data)[0];
        setMsg(data[firstKey][0]);
      } else {
        setMsg("Server not reachable.");
      }
    }
    finally{
      setLoading(false);
    }
  };

  return (
    <>

      <div className="register-root">
        <div className="register-box">
          <h2>
            Create <span>Account</span>
          </h2>
          <p className="register-sub">
            Start your AI-powered career journey
          </p>

          <form onSubmit={handleSubmit} autoComplete="off">
            <input
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />


            <button type="submit" className="register-btn" disabled={loading}>
              Register
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate("/login")}
            >
              Login instead
            </button>
          </form>

          {msg && <p className="register-msg">{msg}</p>}
        </div>
      </div>
    </>
  );
}