import { useEffect, useState, useCallback, useRef } from "react";
import api from "../../services/api";
import "./InterviewPrep.css";


const API = "/interview-prep";

const roleIcons = ["⚙️", "🧠", "🖥️", "📐", "🔬", "🎯", "🛠️", "🚀"];
const topicGradients = [
  ["#FF6B6B", "#FF8E53"],
  ["#4ECDC4", "#44A08D"],
  ["#A18CD1", "#FBC2EB"],
  ["#FDDB92", "#D1FDFF"],
  ["#A1C4FD", "#C2E9FB"],
  ["#FD746C", "#FF9068"],
  ["#43E97B", "#38F9D7"],
  ["#F093FB", "#F5576C"],
];

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function RingChart({ pct, size = 120, stroke = 10 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ;
  return (
    <div className="ip-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1A1A24" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="#C8FF57" strokeWidth={stroke}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.34,1.56,0.64,1)" }}
        />
      </svg>
      <div className="ip-ring-label">
        <span className="pct">{pct}%</span>
        <span className="sub">done</span>
      </div>
    </div>
  );
}

function TopicBar({ topic, idx, completedCount, totalCount, onClick, selected }) {
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const [c1, c2] = topicGradients[idx % topicGradients.length];
  return (
    <div className="ip-topic-row" onClick={onClick} style={{ cursor: "pointer" }}>
      <div className="ip-topic-row-header">
        <span className="ip-topic-row-name" style={selected ? { color: c1 } : {}}>{topic.name}</span>
        <span className={`ip-topic-row-pct${pct === 0 ? " dim" : ""}`}>{pct}%</span>
      </div>
      <div className="ip-topic-track">
        <div
          className="ip-topic-fill"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${c1}, ${c2})` }}
        />
      </div>
      <div className="ip-topic-meta">{completedCount} / {totalCount} tasks done</div>
    </div>
  );
}

function HeatmapCell({ entry, isToday }) {
  let cls = "ip-hm-cell";
  if (entry) {
    const n = entry.tasks_completed;
    if (n >= 8) cls += " lv4";
    else if (n >= 5) cls += " lv3";
    else if (n >= 2) cls += " lv2";
    else if (n >= 1) cls += " lv1";
  }
  if (isToday) cls += " today";
  return (
    <div className={cls}>
      {entry && <span className="ip-hm-tooltip">{entry.date}: {entry.tasks_completed} tasks</span>}
    </div>
  );
}

function WeeklyBar({ calendar }) {
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const entry = calendar.find(c => c.date === key);
    return { day: days[d.getDay()], val: entry ? entry.tasks_completed : 0, isToday: i === 6 };
  });
  const max = Math.max(...week.map(w => w.val), 1);
  return (
    <div className="ip-bar-chart">
      {week.map((w, i) => (
        <div key={i} className="ip-bar-col">
          <span className="ip-bar-val">{w.val > 0 ? w.val : ""}</span>
          <div className="ip-bar-track">
            <div className="ip-bar-fill" style={{ height: `${(w.val / max) * 100}%`, opacity: w.isToday ? 1 : 0.55 }} />
          </div>
          <span className="ip-bar-day" style={w.isToday ? { color: "#C8FF57" } : {}}>{w.day}</span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function InterviewPrep() {
  
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);

  // topics with their todo counts
  const [topicsData, setTopicsData] = useState([]); // [{topic, todos: []}]

  const [calendar, setCalendar] = useState([]);
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(null);
  const [loading, setLoading] = useState(false);

  const dashRef = useRef(null);

  /* FETCH ROLES — merge API data with guaranteed Data Scientist card */
  const fetchRoles = useCallback(async () => {
    try {
      const res = await api.get(`${API}/roles/`);
      const apiRoles = res.data;
      // Ensure Data Scientist is always present
      const hasDS = apiRoles.some(r => r.name.toLowerCase().includes("data scientist"));
      if (!hasDS) {
        apiRoles.push({ id: "__ds__", name: "Data Scientist", description: "ML, statistics, Python, SQL, and more.", _placeholder: true });
      }
      setRoles(apiRoles);
    } catch (err) { console.error(err); }
  }, []);

  /* FETCH CALENDAR */
  const fetchCalendar = useCallback(async () => {
    try {
      const res = await api.get(`${API}/calendar/`);
      setCalendar(res.data);
    } catch (err) { console.error(err); }
  }, []);

  /* SELECT ROLE → fetch topics + todos for each */
  const selectRole = async (role) => {
    if (role._placeholder) {
      alert("Data Scientist role hasn't been added to the database yet. Add it via the Django admin and it will appear here automatically.");
      return;
    }
    setSelectedRole(role);
    setSelectedTopicIdx(null);
    setLoading(true);
    try {
      const topicsRes = await api.get(`${API}/roles/${role.id}/topics/`);
      const topics = topicsRes.data;
      // Fetch todos for every topic in parallel
      const allTodos = await Promise.all(
        topics.map(t => api.get(`${API}/topics/${t.id}/todos/`).then(r => r.data))
      );
      setTopicsData(topics.map((t, i) => ({ topic: t, todos: allTodos[i] || [] })));
      setTimeout(() => dashRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchRoles(); fetchCalendar(); }, []);

  /* DERIVED STATS */
  const totalTodos = topicsData.reduce((s, d) => s + d.todos.length, 0);
  const completedTodos = topicsData.reduce((s, d) => s + d.todos.filter(t => t.completed).length, 0);
  const overallPct = totalTodos === 0 ? 0 : Math.round((completedTodos / totalTodos) * 100);
  const streakDays = (() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 60; i++) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (calendar.find(c => c.date === key && c.tasks_completed > 0)) streak++;
      else if (i > 0) break;
    }
    return streak;
  })();

  const heatmapDays = (() => {
    const days = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, entry: calendar.find(c => c.date === key) || null, isToday: i === 0 });
    }
    return days;
  })();

  const totalCalTasks = calendar.reduce((s, c) => s + c.tasks_completed, 0);
  const selectedTopic = selectedTopicIdx !== null ? topicsData[selectedTopicIdx] : null;

  /* Optimistically bump/decrement today's calendar entry */
  const bumpCalendarToday = (delta) => {
    const todayKey = new Date().toISOString().slice(0, 10);
    setCalendar(prev => {
      const exists = prev.find(c => c.date === todayKey);
      if (exists) {
        return prev.map(c => c.date === todayKey
          ? { ...c, tasks_completed: Math.max(0, c.tasks_completed + delta) }
          : c
        );
      }
      return delta > 0 ? [...prev, { date: todayKey, tasks_completed: delta }] : prev;
    });
  };

  /* TOGGLE A TODO — complete or uncomplete locally + API for completion */
  const toggleTodo = async (topicIdx, todoId, currentlyCompleted) => {
    const newState = !currentlyCompleted;

    // Optimistic UI update
    setTopicsData(prev => prev.map((d, i) =>
      i !== topicIdx ? d : { ...d, todos: d.todos.map(t => t.id === todoId ? { ...t, completed: newState } : t) }
    ));
    // Update weekly bar immediately
    if (newState) {
      await api.post(`${API}/todos/${todoId}/complete/`, {});
      fetchCalendar();
    }

    if (newState) {
      // Completing → call API
      try {
        await api.post(`${API}/todos/${todoId}/complete/`, {});
        // Sync calendar from server to stay accurate
        fetchCalendar();
      } catch (err) {
        console.error(err);
        // Revert
        setTopicsData(prev => prev.map((d, i) =>
          i !== topicIdx ? d : { ...d, todos: d.todos.map(t => t.id === todoId ? { ...t, completed: false } : t) }
        ));
        // bumpCalendarToday(-1);
      }
    }
    // Uncompleting: backend has no endpoint, state is already toggled locally above
  };

  return (
    <>
      <div className="ip-root">
        {/* HEADER */}
        <header className="ip-header">
          <div className="ip-header-left">
            <h1>Interview <span>Prep</span></h1>
            <p>Track your progress, topic by topic.</p>
          </div>
          <div className="ip-streak">
            <span className="flame">🔥</span>
            <span className="count">{streakDays}</span>
            <span style={{ color: "#555" }}>day streak</span>
          </div>
        </header>

        {/* MAIN */}
        <main className="ip-main">

          {/* ROLES */}
          <div className="ip-label">Choose a role</div>
          <div className="ip-roles-grid">
            {roles.map((role, i) => {
              const rTopics = selectedRole?.id === role.id ? topicsData : [];
              const rTotal = rTopics.reduce((s, d) => s + d.todos.length, 0);
              const rDone = rTopics.reduce((s, d) => s + d.todos.filter(t => t.completed).length, 0);
              const rPct = rTotal === 0 ? 0 : Math.round((rDone / rTotal) * 100);
              return (
                <div
                  key={role.id}
                  className={`ip-role-card${selectedRole?.id === role.id ? " selected" : ""}`}
                  onClick={() => selectRole(role)}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  {selectedRole?.id === role.id && <span className="ip-role-badge">Active</span>}
                  {role._placeholder && <span className="ip-role-badge soon">Coming Soon</span>}
                  <span className="ip-role-icon" style={role._placeholder ? { filter: "grayscale(1)", opacity: 0.4 } : {}}>{roleIcons[i % roleIcons.length]}</span>
                  <h4>{role.name}</h4>
                  <p>{role.description || "Click to explore topics and track progress."}</p>
                  {selectedRole?.id === role.id && rTotal > 0 && (
                    <div className="ip-role-mini-bar">
                      <div className="ip-role-mini-bar-track">
                        <div className="ip-role-mini-bar-fill" style={{ width: `${rPct}%` }} />
                      </div>
                      <div className="ip-role-mini-bar-label">{rPct}% complete</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* DASHBOARD */}
          {selectedRole && (
            <div ref={dashRef}>
              <button className="ip-back" onClick={() => { setSelectedRole(null); setTopicsData([]); setSelectedTopicIdx(null); }}>
                ← Back
              </button>

              {loading ? (
                <div className="ip-empty"><span className="big">⏳</span><p>Loading data…</p></div>
              ) : (
                <div className="ip-dash">
                  {/* LEFT COLUMN */}
                  <div>
                    {/* OVERALL PROGRESS */}
                    <div className="ip-card">
                      <div className="ip-card-title">
                        Overall Progress
                        <span className="badge">{selectedRole.name}</span>
                      </div>
                      <div className="ip-ring-row">
                        <RingChart pct={overallPct} size={130} stroke={11} />
                        <div className="ip-ring-stats">
                          <div className="ip-stat-pill">
                            <span className="ip-stat-pill-label">Topics</span>
                            <span className="ip-stat-pill-val">{topicsData.length}</span>
                          </div>
                          <div className="ip-stat-pill">
                            <span className="ip-stat-pill-label">Completed tasks</span>
                            <span className="ip-stat-pill-val" style={{ color: "#C8FF57" }}>{completedTodos} / {totalTodos}</span>
                          </div>
                          <div className="ip-stat-pill">
                            <span className="ip-stat-pill-label">Total tasks done (all time)</span>
                            <span className="ip-stat-pill-val">{totalCalTasks}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* TOPIC PROGRESS BARS */}
                    <div className="ip-card">
                      <div className="ip-card-title">
                        Topic Breakdown
                        <span className="badge">click to inspect</span>
                      </div>
                      {topicsData.length === 0
                        ? <div className="ip-empty"><p>No topics found for this role.</p></div>
                        : topicsData.map((d, i) => {
                            const done = d.todos.filter(t => t.completed).length;
                            return (
                              <TopicBar
                                key={d.topic.id}
                                topic={d.topic}
                                idx={i}
                                completedCount={done}
                                totalCount={d.todos.length}
                                selected={selectedTopicIdx === i}
                                onClick={() => setSelectedTopicIdx(selectedTopicIdx === i ? null : i)}
                              />
                            );
                          })
                      }
                    </div>

                    {/* WEEKLY BAR CHART */}
                    <div className="ip-card">
                      <div className="ip-card-title">This Week's Activity</div>
                      <WeeklyBar calendar={calendar} />
                    </div>


                  </div>

                  {/* RIGHT SIDEBAR */}
                  <div className="ip-sidebar">
                    {selectedTopic ? (
                      <div className="ip-card">
                        <div className="ip-detail-header">
                          <div className="ip-detail-dot" style={{ background: topicGradients[selectedTopicIdx % topicGradients.length][0] }} />
                          <h3>{selectedTopic.topic.name}</h3>
                        </div>
                        {selectedTopic.todos.length === 0
                          ? <p style={{ color: "#444", fontSize: "0.85rem" }}>No tasks in this topic.</p>
                          : selectedTopic.todos.map(todo => (
                              <div key={todo.id} className="ip-todo-row">
                                <button
                                  className={`ip-todo-check${todo.completed ? " checked" : ""}`}
                                  onClick={() => toggleTodo(selectedTopicIdx, todo.id, todo.completed)}
                                  title={todo.completed ? "Mark as incomplete" : "Mark as done"}
                                >
                                  {todo.completed ? "✓" : ""}
                                </button>
                                <span className={`ip-todo-label${todo.completed ? " done" : ""}`}>{todo.title}</span>
                              </div>
                            ))
                        }
                      </div>
                    ) : (
                      <div className="ip-card" style={{ textAlign: "center", padding: "40px 24px" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>👆</div>
                        <p style={{ color: "#555", fontSize: "0.85rem", lineHeight: 1.6 }}>
                          Click any topic bar to see its task list here.
                        </p>
                      </div>
                    )}

                    {/* MINI TOPIC RINGS */}
                    <div className="ip-card">
                      <div className="ip-card-title">Topic-wise Progress</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center" }}>
                        {topicsData.map((d, i) => {
                          const done = d.todos.filter(t => t.completed).length;
                          const pct = d.todos.length === 0 ? 0 : Math.round((done / d.todos.length) * 100);
                          const [c1] = topicGradients[i % topicGradients.length];
                          return (
                            <div key={d.topic.id} style={{ textAlign: "center", cursor: "pointer" }} onClick={() => setSelectedTopicIdx(i)}>
                              <div style={{ position: "relative", width: 60, height: 60 }}>
                                <svg width={60} height={60} viewBox="0 0 60 60" style={{ transform: "rotate(-90deg)" }}>
                                  <circle cx={30} cy={30} r={24} fill="none" stroke="#1A1A24" strokeWidth={6} />
                                  <circle
                                    cx={30} cy={30} r={24} fill="none"
                                    stroke={c1} strokeWidth={6}
                                    strokeDasharray={`${(pct / 100) * 2 * Math.PI * 24} ${2 * Math.PI * 24}`}
                                    strokeLinecap="round"
                                    style={{ transition: "stroke-dasharray 0.7s ease" }}
                                  />
                                </svg>
                                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                  <span style={{ fontFamily: "Syne, sans-serif", fontSize: "0.7rem", fontWeight: 700, color: c1 }}>{pct}%</span>
                                </div>
                              </div>
                              <div style={{ fontSize: "0.62rem", color: "#555", marginTop: 4, maxWidth: 60, wordBreak: "break-word", lineHeight: 1.3 }}>
                                {d.topic.name.length > 10 ? d.topic.name.slice(0, 9) + "…" : d.topic.name}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {!selectedRole && (
            <div className="ip-empty">
              <span className="big">🎯</span>
              <p>Pick a role above to see your progress dashboard.</p>
            </div>
          )}
        </main>
      </div>
    </>
  );
}