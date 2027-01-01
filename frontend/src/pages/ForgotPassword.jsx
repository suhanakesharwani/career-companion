import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/auth";
import "./ForgotPassword.css";

const REQUEST_TIMEOUT_MS = 90000;
const SLOW_HINT_MS = 6000;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [msg, setMsg] = useState(null);
  const slowTimer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => () => clearTimeout(slowTimer.current), []);

  const handleSubmit = async () => {
    if (!email.trim()) {
      setMsg({ text: "Please enter your email.", ok: false });
      return;
    }

    setSending(true);
    setSlow(false);
    setMsg(null);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_HINT_MS);

    try {
      await API.post("forgot-password/", { email }, { timeout: REQUEST_TIMEOUT_MS });
      setMsg({ text: "If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.", ok: true });
    } catch (err) {
      const timedOut = err.code === "ECONNABORTED" || err.code === "ETIMEDOUT";
      setMsg({
        text: timedOut
          ? "The server took too long to answer. Wait a minute and try again."
          : "Something went wrong. Try again in a moment.",
        ok: false,
      });
    } finally {
      clearTimeout(slowTimer.current);
      setSlow(false);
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
        {sending && slow && (
          <p className="fp-hint">The server is waking up. This can take up to a minute.</p>
        )}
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