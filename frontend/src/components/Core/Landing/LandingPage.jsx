import { useNavigate } from "react-router-dom";
import "./LandingPage.css";


export default function Landing() {
  const navigate = useNavigate();

  return (
    <>

      <div className="landing-root">
        <div className="l-container">

          {/* NAVBAR */}
          <nav className="navbar">
            <div className="logo">Career Companion</div>
            <div className="nav-actions">
              <button onClick={() => navigate("/login")}>Login</button>
              <button className="primary" onClick={() => navigate("/register")}>
                Register
              </button>
            </div>
          </nav>

          {/* HERO */}
          <section className="hero">
            <h1>Build a Smarter Career Path</h1>
            <p>
              Resume matching, job tracking, interview preparation, and AI-powered
              career guidance — all in one platform.
            </p>
            <button onClick={() => navigate("/register")}>
              Get Started
            </button>
          </section>

          {/* FEATURES */}
          <section className="features">
            <div className="landing-card">
              <h3>Resume–JD Matcher</h3>
              <p>Analyze skill gaps and match percentage instantly.</p>
            </div>

            <div className="landing-card">
              <h3>Application Tracker</h3>
              <p>Track all job applications with status and deadlines.</p>
            </div>

            <div className="landing-card">
              <h3>Interview Prep</h3>
              <p>Practice technical and HR questions confidently.</p>
            </div>

            <div className="landing-card">
              <h3>Ai Powered Interviews</h3>
              <p>Practice interviews and get AI-powered feedback.</p>
            </div>
          </section>

          {/* QA */}
          <section className="qa">
            <h2>Questions students usually ask</h2>
            <p className="qa-subtitle">
              Everything you need to know before getting started.
            </p>

            <div className="qa-list">
              <details className="qa-item">
                <summary>How does it help in career planning?</summary>
                <p>Analyze resume, track jobs, and prepare smartly.</p>
              </details>

              <details className="qa-item">
                <summary>Is it useful for freshers?</summary>
                <p>Yes — designed specifically for students & beginners.</p>
              </details>

              <details className="qa-item">
                <summary>Is it free?</summary>
                <p>Core features are free to use.</p>
              </details>

              <details className="qa-item">
                <summary>Is my data safe?</summary>
                <p>Your data is securely stored and never shared.</p>
              </details>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="footer">
            © 2026 Career Companion
          </footer>

        </div>
      </div>
    </>
  );
}