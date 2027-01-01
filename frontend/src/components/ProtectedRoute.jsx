import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/auth";

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("me/");
        setIsDemo(String(res.data.username || "").startsWith("demo_"));
        setIsAuth(true);
      } catch {
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) return <div>Loading...</div>;

  if (isAuth === false) return <Navigate to="/login" replace />;

  return (
    <>
      {isDemo && (
        <div className="demo-banner">Demo account: your data is deleted after 24 hours.</div>
      )}
      {children}
    </>
  );
}