import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/auth";
import "./ForgotPassword.css";


export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await API.post("forgot-password/", { email });
      alert("Email sent if user exists!");
      navigate("/login");
    } catch (err) {
      alert("Something went wrong. Try again!");
    }
  };

  return (
    <>
      <div className="fp-root">
        <div className="fp-card">
          <h2>Forgot Password</h2>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="fp-btn" onClick={handleSubmit}>
            Send Reset Link
          </button>
        </div>
      </div>
    </>
  );
}