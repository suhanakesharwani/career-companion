import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import React from "react";
import "./JobTracker.css";



const STATUS_CONFIG = {
  "not applied": { label: "Not Applied", color: "#444",    bg: "#1A1A24", dot: "#555" },
  "applied":     { label: "Applied",     color: "#A1C4FD", bg: "#0D1525", dot: "#A1C4FD" },
  "interview":   { label: "Interview",   color: "#FDDB92", bg: "#1A1500", dot: "#FDDB92" },
  "offer":       { label: "Offer",       color: "#C8FF57", bg: "#111A0D", dot: "#C8FF57" },
  "rejected":    { label: "Rejected",    color: "#FF6B6B", bg: "#1A0D0D", dot: "#FF6B6B" },
};

const EMPTY_FORM = {
  company: "", role: "", status: "not applied",
  job_link: "", date_applied: "", deadline: "", notes: "",
};




const FormFields = React.memo(function FormFields({ values, onChange, isEdit = false }) {
  return (
    <>
      <div className="jt-field-row">
        <div className="jt-field">
          <label>Company {!isEdit && "*"}</label>
          <input name="company" placeholder="e.g. Google" value={values.company || ""} onChange={onChange} required={!isEdit} />
        </div>
        <div className="jt-field">
          <label>Role {!isEdit && "*"}</label>
          <input name="role" placeholder="e.g. SWE Intern" value={values.role || ""} onChange={onChange} required={!isEdit} />
        </div>
      </div>
      <div className="jt-field">
        <label>Status</label>
        <select name="status" value={values.status || "not applied"} onChange={onChange}>
          {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
            <option key={val} value={val}>{cfg.label}</option>
          ))}
        </select>
      </div>
      <div className="jt-field">
        <label>Job Link</label>
        <input name="job_link" placeholder="https://..." value={values.job_link || ""} onChange={onChange} />
      </div>
      <div className="jt-field-row">
        <div className="jt-field">
          <label>Date Applied</label>
          <input type="date" name="date_applied" value={values.date_applied || ""} onChange={onChange} />
        </div>
        <div className="jt-field">
          <label>Deadline</label>
          <input type="date" name="deadline" value={values.deadline || ""} onChange={onChange} />
        </div>
      </div>
      <div className="jt-field">
        <label>Notes</label>
        <textarea name="notes" placeholder="Any notes, contacts, links…" value={values.notes || ""} onChange={onChange} />
      </div>
    </>
  );
});

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["not applied"];
  return (
    <span className="jt-status-badge" style={{ background: cfg.bg, color: cfg.color }}>
      <span className="jt-status-dot" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

function formatDate(d) {
  if (!d) return null;
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
}

export default function JobTracker() {
  
  const navigate = useNavigate();
  

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [form, setForm] = useState({ ...EMPTY_FORM });

  
  const fetchJobs = useCallback(async () => {
   
    setLoading(true);
    try {
      const res = await api.get("/application-tracker/job-application/");
      setJobs(Array.isArray(res.data) ? res.data : res.data.results || []);
    } catch { setJobs([]); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.date_applied) delete payload.date_applied;
    if (!payload.deadline) delete payload.deadline;
    await api.post("/application-tracker/job-application/", payload);
    setForm({ ...EMPTY_FORM });
    fetchJobs();
  };

  const startEditing = (job) => {
    setEditingJob(job.id);
    setEditForm({ ...EMPTY_FORM, ...job });
  };

  const updateJob = async (e) => {
    e.preventDefault();
    const payload = { ...editForm };
    if (!payload.date_applied) delete payload.date_applied;
    if (!payload.deadline) delete payload.deadline;
    await api.patch(`/application-tracker/job-application/${editingJob}/`, payload);
    setEditingJob(null);
    fetchJobs();
  };

  const filtered = useMemo(() => jobs.filter(job => {
    const matchesStatus = filterStatus === "all" || job.status === filterStatus;
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      job.company?.toLowerCase().includes(q) ||
      job.role?.toLowerCase().includes(q) ||
      job.notes?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  }), [jobs, filterStatus, search]);

  const statCounts = useMemo(() => {
    const c = {};
    jobs.forEach(j => { c[j.status] = (c[j.status] || 0) + 1; });
    return c;
  }, [jobs]);

  return (
    <>
      <div className="jt-root">
        <div className="jt-container">

          {/* TOPBAR */}
          <div className="jt-topbar">
            <div className="jt-logo">Career <span>Companion</span></div>
            <button className="jt-back" onClick={() => navigate("/")}>← Home</button>
          </div>

          {/* HERO */}
          <div className="jt-hero">
            <div>
              <div className="jt-hero-eyebrow">Application Tracker</div>
              <h1>Job <span>Tracker</span></h1>
              <p className="jt-hero-sub">Track every application, deadline, and follow-up in one place.</p>
            </div>
            <div className="jt-stats">
              <div className="jt-stat">
                <div className="val" style={{ color: "var(--accent)" }}>{jobs.length}</div>
                <div className="lbl">Total</div>
              </div>
              <div className="jt-stat-div" />
              <div className="jt-stat">
                <div className="val" style={{ color: STATUS_CONFIG.interview.color }}>{statCounts.interview || 0}</div>
                <div className="lbl">Interviews</div>
              </div>
              <div className="jt-stat-div" />
              <div className="jt-stat">
                <div className="val" style={{ color: STATUS_CONFIG.offer.color }}>{statCounts.offer || 0}</div>
                <div className="lbl">Offers</div>
              </div>
            </div>
          </div>

          {/* LAYOUT */}
          <div className="jt-layout">

            {/* LEFT: ADD FORM */}
            <div className="jt-panel">
              <div className="jt-panel-title">
                Add Application
                <span className="badge">New</span>
              </div>
              <form onSubmit={handleSubmit}>
                <FormFields values={form} onChange={handleChange} />
                <button type="submit" className="jt-submit">Add Application →</button>
              </form>
            </div>

            {/* RIGHT: SEARCH + CARDS */}
            <div className="jt-right">

              {/* CONTROLS */}
              <div className="jt-controls">
                <div className="jt-search-wrap">
                  <span className="jt-search-icon">🔍</span>
                  <input
                    className="jt-search"
                    placeholder="Search company, role, notes…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <div className="jt-filter-chips">
                  <button
                    className={`jt-chip all${filterStatus === "all" ? " active" : ""}`}
                    onClick={() => setFilterStatus("all")}
                  >All</button>
                  {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                    <button
                      key={val}
                      className="jt-chip"
                      style={filterStatus === val
                        ? { background: cfg.bg, color: cfg.color, borderColor: cfg.color }
                        : { background: "var(--faint)", color: "var(--muted)", borderColor: "var(--border)" }
                      }
                      onClick={() => setFilterStatus(filterStatus === val ? "all" : val)}
                    >
                      {cfg.label}{statCounts[val] ? ` (${statCounts[val]})` : ""}
                    </button>
                  ))}
                </div>
                <span className="jt-results-count">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
              </div>

              {/* CARDS */}
              {loading ? (
                <div className="jt-empty"><span className="big">⏳</span><p>Loading applications…</p></div>
              ) : filtered.length === 0 ? (
                <div className="jt-empty">
                  <span className="big">{search || filterStatus !== "all" ? "🔎" : "📋"}</span>
                  <p>{search || filterStatus !== "all"
                    ? "No matches found. Try adjusting your search or filter."
                    : "No applications yet. Add your first one!"}</p>
                </div>
              ) : filtered.map((job, idx) => (
                <div key={job.id} className="jt-card" style={{ animationDelay: `${idx * 0.04}s` }}>
                  <div className="jt-card-header">
                    <div className="jt-card-left">
                      <div className="jt-card-company">{job.company}</div>
                      <div className="jt-card-role">{job.role}</div>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>

                  <div className="jt-card-meta">
                    {job.date_applied && (
                      <span>
                        <span className="jt-meta-label">Applied</span>
                        {formatDate(job.date_applied)}
                      </span>
                    )}
                    {job.deadline && (
                      <span>
                        <span className="jt-meta-label">Deadline</span>
                        {formatDate(job.deadline)}
                      </span>
                    )}
                    {job.job_link && (
                      <a href={job.job_link} target="_blank" rel="noreferrer" className="jt-card-link"
                        onClick={e => e.stopPropagation()}>
                        🔗 View Posting
                      </a>
                    )}
                  </div>

                  {job.notes && <div className="jt-card-notes">{job.notes}</div>}

                  <div className="jt-card-actions">
                    <button
                      className="jt-edit-btn"
                      onClick={() => editingJob === job.id ? setEditingJob(null) : startEditing(job)}
                    >
                      {editingJob === job.id ? "✕ Cancel" : "✏️ Edit"}
                    </button>
                  </div>

                  {editingJob === job.id && (
                    <form className="jt-edit-form" onSubmit={updateJob}>
                      <FormFields values={editForm} onChange={handleEditChange} isEdit />
                      <div className="jt-edit-actions">
                        <button type="submit" className="jt-save-btn">Save Changes</button>
                        <button type="button" className="jt-cancel-sm" onClick={() => setEditingJob(null)}>Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}