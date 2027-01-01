import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/auth";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email.trim()) {
      setMsg({ text: "Please enter your email.", ok: false });
      return;
    }

    setSending(true);
    setMsg(null);
    try {
      await API.post("forgot-password/", { email });
      setMsg({ text: "If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.", ok: true });
    } catch (err) {
      setMsg({ text: "Something went wrong. Try again in a moment.", ok: false });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fp-root">
      <div className="fp-card">
        <h2>Forgot Password</h2>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {msg && (
          <p className={`fp-msg ${msg.ok ? "fp-msg--ok" : "fp-msg--error"}`}>{msg.text}</p>
        )}
        <button className="fp-btn" onClick={handleSubmit} disabled={sending}>
          {sending ? "Sending..." : "Send Reset Link"}
        </button>
        <button className="fp-btn fp-btn--ghost" onClick={() => navigate("/login")}>
          Back to login
        </button>
      </div>
    </div>
  );
}