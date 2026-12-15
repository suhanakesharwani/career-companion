import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../../services/auth";
import "./Home.css";
import { usePlexusAnimation } from "../../../hooks/usePlexus";



/* ── DATA ── */
const tools = [
  { num: "01", icon: "⚡", title: "Resume–JD Matcher", desc: "Compare your resume with job descriptions and instantly surface missing skills and keyword gaps.", btn: "Start Matching", route: "/matcher" },
  { num: "02", icon: "🤖", title: "Ai-Interview", desc: "Practice interviews, get AI-powered feedback on your responses, and receive actionable insights to improve confidence, clarity, and performance.", btn: "Interview With Ai", route: "/ai-interview" },
  { num: "03", icon: "📌", title: "Job Tracker", desc: "Manage applications, deadlines, and follow-ups in one clean, distraction-free dashboard.", btn: "Track Jobs", route: "/jobs" },
  { num: "04", icon: "🎯", title: "Interview Prep", desc: "Structured learning paths, topic-wise progress tracking, and daily activity to keep you sharp.", btn: "Start Prep", route: "/interview-prep" },
];

const whyItems = [
  "Understand your current level instantly",
  "Track job applications clearly",
  "Identify and close skill gaps",
  "Stay consistent with structured prep",
];

const steps = [
  { num: "1", title: "Upload your resume", desc: "Drop in your latest CV to get an instant baseline analysis." },
  { num: "2", title: "Paste a job description", desc: "Let the matcher identify gaps between your profile and the role." },
  { num: "3", title: "Practice interviews", desc: "Run AI mock sessions tailored to the specific role and company." },
  { num: "4", title: "Track & land the job", desc: "Monitor every application and follow-up until you get the offer." },
];

const metrics = [
  { val: "3×", label: "faster gap identification vs manual review", sub: "Resume Matcher" },
  { val: "94%", label: "of users felt more prepared after AI interviews", sub: "AI Interview" },
  { val: "2 min", label: "average time to set up a new job application", sub: "Job Tracker" },
  { val: "∞", label: "interview questions across all domains", sub: "Interview Prep" },
];

const testimonials = [
  { initials: "AK", text: "The resume matcher flagged skills I'd completely forgotten to mention. Got a callback the same week I updated my CV.", name: "Aryan K.", role: "SWE — landed at a Series B startup" },
  { initials: "PS", text: "Doing five AI mock interviews before the real one was a game-changer. I went in knowing exactly where I stumbled.", name: "Priya S.", role: "Product Manager — hired at a FAANG" },
  { initials: "MR", text: "The job tracker kept me sane during a 3-month search. No more messy spreadsheets or forgotten follow-ups.", name: "Marcus R.", role: "Data Analyst — offer accepted" },
];

const tips = [
  { tag: "Resume", title: "Tailor every single application", desc: "Generic resumes get filtered out fast. Use the matcher to mirror the exact language in each JD — ATS systems rank keyword density heavily." },
  { tag: "Interview", title: "Use the STAR method consistently", desc: "Situation, Task, Action, Result. Structure every behavioural answer this way and you'll sound confident even when improvising." },
  { tag: "Strategy", title: "Apply in focused sprints", desc: "Sending 50 low-effort applications wastes more time than 10 targeted ones. Use the tracker to stay focused on quality over volume." },
  { tag: "Mindset", title: "Track rejections, not just wins", desc: "Every rejection carries signal. Log the stage at which you dropped out — patterns reveal where to focus your prep energy." },
  { tag: "Research", title: "Know the company cold", desc: "Interviewers can always tell who've done homework. Research recent news, the team's mission, and product direction before any call." },
  { tag: "Follow-up", title: "Send a note within 24 hours", desc: "A concise thank-you email referencing a specific moment from the interview stands out. Most candidates skip it — don't be most candidates." },
];

const checklist = [
  { label: "Resume uploaded and matched against a JD", done: false, tag: "Step 1" },
  { label: "AI mock interview completed at least once", done: false, tag: "Step 2" },
  { label: "First job application added to tracker", done: false, tag: "Step 3" },
  { label: "Interview prep path selected", done: false, tag: "Step 4" },
  { label: "Follow-up reminders set for active applications", done: false, tag: "Step 5" },
  { label: "Weak skill areas identified and noted", done: false, tag: "Step 6" },
];

/* ─────────────────────────────────────────────
   HOME COMPONENT
───────────────────────────────────────────── */
export default function Home() {
  const [message, setMessage] = useState("");
  const navigate   = useNavigate();
  const canvasRef  = useRef(null);

  usePlexusAnimation(canvasRef);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("me/");
        setMessage(`Welcome back, ${res.data.username}`);
      } catch {
        navigate("/login");
      }
    };
    checkAuth();
  }, [navigate]);

  return (
    <>
      <div className="home-root">

        {/* ── PLEXUS BACKGROUND ── */}
        <canvas ref={canvasRef} className="home-bg-canvas" />

        <div className="home-container">

          {/* TOPBAR */}
          <div className="home-topbar">
            <div className="home-logo">Career <span>Companion</span></div>
            <div className="home-topbar-right">
              <div className="home-pill">
                <span className="dot" />
                <span>Active workspace</span>
              </div>
            </div>
          </div>

          {/* HERO */}
          <div className="home-hero">
            <div>
              <div className="home-hero-eyebrow">AI-powered career tools</div>
              <h1>
                Your <span className="accent">career,</span><br />
                <span className="italic">elevated.</span>
              </h1>
              <p className="home-hero-sub">
                Plan smarter, track progress, and improve your chances with structured tools built for job seekers.
              </p>
              {message && <div className="home-msg">👋 {message}</div>}
            </div>
            <div className="home-hero-right">
              <div className="home-hero-stats">
                <div className="home-stat">
                  <div className="val">4</div>
                  <div className="lbl">Tools</div>
                </div>
                <div className="home-stat-divider" />
                <div className="home-stat">
                  <div className="val">∞</div>
                  <div className="lbl">Potential</div>
                </div>
              </div>
            </div>
          </div>

          {/* TOOLS */}
          <div className="home-tools">
            <div className="home-section-label">What would you like to work on today?</div>
            <div className="home-grid">
              {tools.map((tool) => (
                <div key={tool.num} className="home-card" onClick={() => tool.route && navigate(tool.route)}>
                  <div className="home-card-top">
                    <span className="home-card-num">{tool.num}</span>
                    <div className="home-card-icon">{tool.icon}</div>
                  </div>
                  <h3>{tool.title}</h3>
                  <p>{tool.desc}</p>
                  <div className="home-card-footer">
                    {tool.route ? (
                      <button className="home-btn" onClick={(e) => { e.stopPropagation(); navigate(tool.route); }}>
                        {tool.btn} →
                      </button>
                    ) : (
                      <button className="home-btn-ghost" onClick={(e) => { e.stopPropagation(); alert("Feature in progress"); }}>
                        {tool.btn}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WHY STRIP */}
          <div className="home-strip">
            <div className="home-strip-label">Why this helps</div>
            <div className="home-strip-items">
              {whyItems.map((item, i) => (
                <div key={i} className="home-strip-item">
                  <span className="strip-num">0{i + 1}</span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* HOW IT WORKS */}
          <div className="home-how">
            <div className="home-section-label">How it works</div>
            <div className="home-steps">
              {steps.map((s) => (
                <div key={s.num} className="home-step">
                  <div className="home-step-circle">{s.num}</div>
                  <h4>{s.title}</h4>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* METRICS */}
          <div style={{ padding: "0 48px 56px", borderBottom: "1px solid var(--border)" }}>
            <div className="home-section-label">By the numbers</div>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
              gap: "2px", background: "var(--border)",
              borderRadius: "20px", overflow: "hidden", border: "1px solid var(--border)",
            }}>
              {metrics.map((m, i) => (
                <div key={i} className="home-metric-cell">
                  <div className="home-metric-big">{m.val}</div>
                  <div className="home-metric-label">{m.label}</div>
                  <div className="home-metric-sub">{m.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* TESTIMONIALS */}
          <div className="home-testimonials">
            <div className="home-section-label">What users say</div>
            <div className="home-testi-grid">
              {testimonials.map((t, i) => (
                <div key={i} className="home-testi-card">
                  <div className="home-testi-quote">"</div>
                  <p className="home-testi-text">{t.text}</p>
                  <div className="home-testi-author">
                    <div className="home-testi-avatar">{t.initials}</div>
                    <div>
                      <div className="home-testi-name">{t.name}</div>
                      <div className="home-testi-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TIPS */}
          <div className="home-tips">
            <div className="home-section-label">Quick tips for job seekers</div>
            <div className="home-tips-grid">
              {tips.map((tip, i) => (
                <div key={i} className="home-tip-card">
                  <div className="home-tip-tag">{tip.tag}</div>
                  <h4>{tip.title}</h4>
                  <p>{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CHECKLIST */}
          <div className="home-checklist">
            <div className="home-checklist-left">
              <h2>Your <span>getting started</span> checklist</h2>
              <p>New here? Work through these six steps to get the most out of Career Companion. Each one takes less than five minutes and builds on the last.</p>
            </div>
            <div className="home-checklist-items">
              {checklist.map((item, i) => (
                <div key={i} className="home-check-item">
                  <div className={`home-check-box${item.done ? " done" : ""}`} />
                  <span className="home-check-label">{item.label}</span>
                  <span className="home-check-tag">{item.tag}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="home-cta">
            <div className="home-cta-left">
              <h2>Ready to land your <span>next role?</span></h2>
              <p>Pick a tool and start — you're already ahead of anyone who hasn't.</p>
            </div>
            <div className="home-cta-actions">
              <button className="home-btn" onClick={() => navigate("/matcher")}>Match my resume →</button>
              <button className="home-btn-ghost" onClick={() => navigate("/ai-interview")}>Practice an interview</button>
            </div>
          </div>

          {/* FOOTER */}
          <div className="home-footer">
            <p>Built for job seekers who take it seriously.</p>
            <span className="home-footer-accent">CAREER COMPANION</span>
          </div>

        </div>
      </div>
    </>
  );
}