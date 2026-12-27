import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/auth";
import "./ResetPassword.css";

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState(null);

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      setMsg({ text: "Passwords do not match!", ok: false });
      return;
    }

    try {
      await API.post(`reset-password/${uid}/${token}/`, {
        password,
        confirm_password: confirmPassword,
      });
      setMsg({ text: "Password reset successful! Redirecting to login...", ok: true });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setMsg({ text: "Failed to reset password. Try again!", ok: false });
    }
  };

  return (
    <div className="rp-root">
      <div className="rp-card">
        <h2>Reset Password</h2>
        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        {msg && (
          <p className={`rp-msg ${msg.ok ? "rp-msg--ok" : "rp-msg--error"}`}>{msg.text}</p>
        )}
        <button className="rp-btn" onClick={handleSubmit}>
          Reset Password
        </button>
      </div>
    </div>
  );
}