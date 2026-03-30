import { useState, useEffect, useCallback } from "react";

const PHASES = [
  { name: "Prep Only", weeks: "1-3", color: "#8b5cf6" },
  { name: "Warm-up Apps", weeks: "4-8", color: "#f59e0b" },
  { name: "Target Apps", weeks: "9-12", color: "#10b981" },
];

const DAILY_TASKS = [
  { id: "coding", label: "Coding Problem", icon: "⚡", category: "skill" },
  { id: "sysdesign", label: "System Design Study", icon: "🏗️", category: "skill" },
  { id: "project", label: "Project Work", icon: "🚀", category: "skill" },
  { id: "article", label: "Tech Article/Video", icon: "📖", category: "skill" },
  { id: "applied", label: "Jobs Applied", icon: "📨", category: "job" },
  { id: "interview", label: "Interview Done", icon: "🎯", category: "job" },
  { id: "mockinterview", label: "Mock Interview", icon: "🎭", category: "job" },
  { id: "networking", label: "Networking/Outreach", icon: "🤝", category: "job" },
];

const WEEKLY_GOALS = {
  coding: 5, sysdesign: 3, project: 5, article: 5,
  applied: 5, interview: 1, mockinterview: 1, networking: 3,
};

const STORAGE_KEY = "job-switch-tracker-v2";

const getToday = () => new Date().toISOString().split("T")[0];
const getWeekNumber = (startDate, date) => {
  const s = new Date(startDate);
  const d = new Date(date);
  return Math.max(1, Math.floor((d - s) / (1000 * 60 * 60 * 24 * 7)) + 1);
};
const getCurrentPhase = (w) => (w <= 3 ? 0 : w <= 8 ? 1 : 2);

const load = () => {
  try {
    const d = localStorage.getItem(STORAGE_KEY);
    return d ? JSON.parse(d) : null;
  } catch { return null; }
};

const defaultData = () => ({
  startDate: getToday(),
  days: {},
  notes: {},
  milestones: {
    nextjs_started: false, nextjs_deployed: false, tests_added: false,
    ai_feature: false, resume_updated: false, linkedin_updated: false,
    github_cleaned: false, showcase_done: false, first_application: false,
    first_interview: false, first_offer: false,
  },
});

const MILESTONES = [
  { key: "nextjs_started", label: "Started Next.js project" },
  { key: "nextjs_deployed", label: "Deployed project on Vercel" },
  { key: "tests_added", label: "Added tests (70%+ coverage)" },
  { key: "ai_feature", label: "Built AI-powered feature" },
  { key: "resume_updated", label: "Resume overhauled" },
  { key: "linkedin_updated", label: "LinkedIn optimized" },
  { key: "github_cleaned", label: "GitHub profile cleaned up" },
  { key: "showcase_done", label: "Showcase project complete" },
  { key: "first_application", label: "First job application sent" },
  { key: "first_interview", label: "First interview completed" },
  { key: "first_offer", label: "🎉 First offer received!" },
];

export default function App() {
  const [data, setData] = useState(() => load() || defaultData());
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [view, setView] = useState("today");
  const [noteText, setNoteText] = useState("");

  const save = useCallback((newData) => {
    setData(newData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  }, []);

  const toggleTask = (taskId) => {
    const d = { ...data, days: { ...data.days } };
    if (!d.days[selectedDate]) d.days[selectedDate] = {};
    d.days[selectedDate] = { ...d.days[selectedDate] };
    d.days[selectedDate][taskId] = (d.days[selectedDate][taskId] || 0) + 1;
    save(d);
  };

  const decrementTask = (taskId) => {
    const d = { ...data, days: { ...data.days } };
    if (!d.days[selectedDate]) return;
    d.days[selectedDate] = { ...d.days[selectedDate] };
    const cur = d.days[selectedDate][taskId] || 0;
    if (cur > 0) d.days[selectedDate][taskId] = cur - 1;
    save(d);
  };

  const toggleMilestone = (key) => {
    save({ ...data, milestones: { ...data.milestones, [key]: !data.milestones[key] } });
  };

  const saveNote = () => {
    save({ ...data, notes: { ...data.notes, [selectedDate]: noteText } });
  };

  const resetStartDate = () => save({ ...data, startDate: getToday() });

  useEffect(() => {
    setNoteText(data?.notes?.[selectedDate] || "");
  }, [selectedDate, data]);

  const today = getToday();
  const week = getWeekNumber(data.startDate, selectedDate);
  const phase = getCurrentPhase(week);
  const dayData = data.days[selectedDate] || {};

  const totalDaysTracked = Object.keys(data.days).filter(d =>
    Object.values(data.days[d] || {}).some(v => v > 0)
  ).length;

  const getWeeklyStats = () => {
    const ws = new Date(data.startDate);
    ws.setDate(ws.getDate() + (week - 1) * 7);
    const stats = {};
    DAILY_TASKS.forEach(t => { stats[t.id] = 0; });
    for (let i = 0; i < 7; i++) {
      const d = new Date(ws);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split("T")[0];
      if (data.days[key]) {
        Object.entries(data.days[key]).forEach(([k, v]) => {
          stats[k] = (stats[k] || 0) + v;
        });
      }
    }
    return stats;
  };

  const getTotalStats = () => {
    const stats = {};
    DAILY_TASKS.forEach(t => { stats[t.id] = 0; });
    Object.values(data.days).forEach(day => {
      Object.entries(day).forEach(([k, v]) => {
        stats[k] = (stats[k] || 0) + v;
      });
    });
    return stats;
  };

  const weekStats = getWeeklyStats();
  const totalStats = getTotalStats();
  const milestoneDone = Object.values(data.milestones).filter(Boolean).length;
  const milestoneTotal = Object.keys(data.milestones).length;

  const streak = (() => {
    let count = 0;
    let d = new Date(today);
    while (true) {
      const key = d.toISOString().split("T")[0];
      if (Object.values(data.days[key] || {}).some(v => v > 0)) {
        count++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return count;
  })();

  const navDays = [];
  for (let i = -3; i <= 3; i++) {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + i);
    navDays.push(d.toISOString().split("T")[0]);
  }

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const s = {
    container: { fontFamily: "system-ui, -apple-system, sans-serif", maxWidth: 480, margin: "0 auto", padding: "0 16px 32px", background: "#0f172a", minHeight: "100vh", color: "#e2e8f0" },
    header: { textAlign: "center", padding: "20px 0 12px" },
    title: { fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0, letterSpacing: -0.5 },
    subtitle: { fontSize: 12, color: "#94a3b8", marginTop: 4 },
    phaseBar: { display: "flex", gap: 4, margin: "16px 0", borderRadius: 10, overflow: "hidden" },
    phaseSegment: (i) => ({
      flex: i === 1 ? 5 : i === 0 ? 3 : 4, padding: "8px 0", textAlign: "center",
      fontSize: 11, fontWeight: phase === i ? 700 : 500,
      color: phase === i ? "#fff" : "#94a3b8",
      background: phase === i ? PHASES[i].color : "#1e293b",
    }),
    statsRow: { display: "flex", gap: 8, margin: "12px 0" },
    statCard: { flex: 1, background: "#1e293b", borderRadius: 12, padding: "12px 8px", textAlign: "center" },
    statNum: { fontSize: 22, fontWeight: 700, color: "#f1f5f9" },
    statLabel: { fontSize: 10, color: "#94a3b8", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 },
    dateNav: { display: "flex", alignItems: "center", justifyContent: "center", gap: 4, margin: "16px 0" },
    dateBtn: (sel) => ({
      width: 44, height: 52, borderRadius: 12, border: "none",
      background: sel ? "#8b5cf6" : "#1e293b", color: sel ? "#fff" : "#94a3b8",
      cursor: "pointer", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: sel ? 700 : 500,
    }),
    dateBtnDay: { fontSize: 16, fontWeight: 700, lineHeight: 1 },
    section: { margin: "20px 0" },
    sectionTitle: { fontSize: 13, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 },
    taskRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#1e293b", borderRadius: 12, marginBottom: 6 },
    taskLeft: { display: "flex", alignItems: "center", gap: 10 },
    taskIcon: { fontSize: 18 },
    taskLabel: { fontSize: 14, color: "#e2e8f0", fontWeight: 500 },
    taskControls: { display: "flex", alignItems: "center", gap: 8 },
    counterBtn: { width: 28, height: 28, borderRadius: 8, border: "none", fontSize: 16, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
    taskCount: (v) => ({ fontSize: 16, fontWeight: 700, color: v > 0 ? "#8b5cf6" : "#475569", minWidth: 20, textAlign: "center" }),
    tab: (active) => ({
      flex: 1, padding: "10px 0", border: "none", borderRadius: 10,
      background: active ? "#8b5cf6" : "transparent",
      color: active ? "#fff" : "#94a3b8", fontSize: 13, fontWeight: 600, cursor: "pointer",
    }),
    weeklyBar: { height: 6, borderRadius: 3, background: "#0f172a", overflow: "hidden", marginTop: 6 },
    weeklyFill: (pct, color) => ({ height: "100%", width: `${Math.min(pct, 100)}%`, background: color, borderRadius: 3, transition: "width 0.3s" }),
    milestoneRow: { display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#1e293b", borderRadius: 12, marginBottom: 6, cursor: "pointer" },
    checkbox: (done) => ({
      width: 22, height: 22, borderRadius: 6, border: done ? "none" : "2px solid #475569",
      background: done ? "#10b981" : "transparent", display: "flex", alignItems: "center",
      justifyContent: "center", fontSize: 13, color: "#fff", flexShrink: 0,
    }),
    milestoneText: (done) => ({ fontSize: 14, color: done ? "#94a3b8" : "#e2e8f0", textDecoration: done ? "line-through" : "none", fontWeight: 500 }),
    textarea: { width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 12, color: "#e2e8f0", fontSize: 14, resize: "vertical", minHeight: 72, fontFamily: "inherit", boxSizing: "border-box" },
    saveBtn: { marginTop: 8, padding: "8px 20px", background: "#8b5cf6", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" },
    resetBtn: { background: "none", border: "1px solid #334155", color: "#94a3b8", padding: "6px 14px", borderRadius: 8, fontSize: 11, cursor: "pointer", marginTop: 4 },
  };

  return (
    <div style={s.container}>
      <div style={s.header}>
        <h1 style={s.title}>Job Switch Tracker</h1>
        <p style={s.subtitle}>Week {Math.min(week, 12)} of 12 · Phase: {PHASES[Math.min(phase, 2)].name}</p>
      </div>

      <div style={s.phaseBar}>
        {PHASES.map((p, i) => (
          <div key={i} style={s.phaseSegment(i)}>
            {p.name}<div style={{ fontSize: 10, opacity: 0.7 }}>Wk {p.weeks}</div>
          </div>
        ))}
      </div>

      <div style={s.statsRow}>
        <div style={s.statCard}>
          <div style={{ ...s.statNum, color: "#f59e0b" }}>🔥 {streak}</div>
          <div style={s.statLabel}>Day Streak</div>
        </div>
        <div style={s.statCard}>
          <div style={s.statNum}>{totalDaysTracked}</div>
          <div style={s.statLabel}>Days Active</div>
        </div>
        <div style={s.statCard}>
          <div style={{ ...s.statNum, color: "#10b981" }}>{totalStats.applied || 0}</div>
          <div style={s.statLabel}>Applied</div>
        </div>
        <div style={s.statCard}>
          <div style={{ ...s.statNum, color: "#8b5cf6" }}>{totalStats.interview || 0}</div>
          <div style={s.statLabel}>Interviews</div>
        </div>
      </div>

      <div style={s.dateNav}>
        {navDays.map(d => {
          const dt = new Date(d + "T00:00:00");
          const isSel = d === selectedDate;
          const hasData = data.days[d] && Object.values(data.days[d]).some(v => v > 0);
          return (
            <button key={d} onClick={() => setSelectedDate(d)} style={s.dateBtn(isSel)}>
              <span style={{ fontSize: 10, opacity: 0.7 }}>{dayNames[dt.getDay()]}</span>
              <span style={s.dateBtnDay}>{dt.getDate()}</span>
              {hasData && !isSel && <span style={{ width: 4, height: 4, borderRadius: 2, background: "#8b5cf6", marginTop: 2 }} />}
              {d === today && !isSel && <span style={{ width: 4, height: 4, borderRadius: 2, background: "#f59e0b", marginTop: 2 }} />}
            </button>
          );
        })}
      </div>
      <div style={{ textAlign: "center", fontSize: 12, color: "#64748b", marginBottom: 8 }}>
        {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        {selectedDate === today && <span style={{ color: "#f59e0b", marginLeft: 6 }}>● Today</span>}
      </div>

      <div style={{ display: "flex", gap: 4, background: "#1e293b", borderRadius: 12, padding: 4, marginBottom: 16 }}>
        {["today", "weekly", "milestones"].map(v => (
          <button key={v} onClick={() => setView(v)} style={s.tab(view === v)}>
            {v === "today" ? "Daily Log" : v === "weekly" ? "Weekly" : "Milestones"}
          </button>
        ))}
      </div>

      {view === "today" && (
        <>
          <div style={s.section}>
            <div style={s.sectionTitle}>Skills & Learning</div>
            {DAILY_TASKS.filter(t => t.category === "skill").map(task => {
              const val = dayData[task.id] || 0;
              return (
                <div key={task.id} style={s.taskRow}>
                  <div style={s.taskLeft}>
                    <span style={s.taskIcon}>{task.icon}</span>
                    <span style={s.taskLabel}>{task.label}</span>
                  </div>
                  <div style={s.taskControls}>
                    <button onClick={() => decrementTask(task.id)} style={{ ...s.counterBtn, background: "#0f172a", color: "#94a3b8" }}>−</button>
                    <span style={s.taskCount(val)}>{val}</span>
                    <button onClick={() => toggleTask(task.id)} style={{ ...s.counterBtn, background: "#8b5cf6", color: "#fff" }}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={s.section}>
            <div style={s.sectionTitle}>Job Hunt</div>
            {DAILY_TASKS.filter(t => t.category === "job").map(task => {
              const val = dayData[task.id] || 0;
              return (
                <div key={task.id} style={s.taskRow}>
                  <div style={s.taskLeft}>
                    <span style={s.taskIcon}>{task.icon}</span>
                    <span style={s.taskLabel}>{task.label}</span>
                  </div>
                  <div style={s.taskControls}>
                    <button onClick={() => decrementTask(task.id)} style={{ ...s.counterBtn, background: "#0f172a", color: "#94a3b8" }}>−</button>
                    <span style={s.taskCount(val)}>{val}</span>
                    <button onClick={() => toggleTask(task.id)} style={{ ...s.counterBtn, background: "#8b5cf6", color: "#fff" }}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={s.section}>
            <div style={s.sectionTitle}>Notes for Today</div>
            <textarea style={s.textarea} value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="What did you learn? Interview feedback? Ideas..." />
            <button onClick={saveNote} style={s.saveBtn}>Save Note</button>
          </div>
        </>
      )}

      {view === "weekly" && (
        <div style={s.section}>
          <div style={s.sectionTitle}>Week {Math.min(week, 12)} Progress vs Goals</div>
          {DAILY_TASKS.map(task => {
            const val = weekStats[task.id] || 0;
            const goal = WEEKLY_GOALS[task.id] || 5;
            const pct = (val / goal) * 100;
            const color = pct >= 100 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
            return (
              <div key={task.id} style={{ ...s.taskRow, flexDirection: "column", alignItems: "stretch", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={s.taskLeft}>
                    <span style={s.taskIcon}>{task.icon}</span>
                    <span style={s.taskLabel}>{task.label}</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color }}>{val}/{goal}</span>
                </div>
                <div style={s.weeklyBar}><div style={s.weeklyFill(pct, color)} /></div>
              </div>
            );
          })}
          <div style={{ marginTop: 20 }}>
            <div style={s.sectionTitle}>All-Time Totals</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {DAILY_TASKS.map(task => (
                <div key={task.id} style={{ background: "#1e293b", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
                  <span>{task.icon}</span>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>{totalStats[task.id] || 0}</div>
                    <div style={{ fontSize: 10, color: "#64748b" }}>{task.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "milestones" && (
        <div style={s.section}>
          <div style={s.sectionTitle}>Key Milestones ({milestoneDone}/{milestoneTotal})</div>
          <div style={{ ...s.weeklyBar, marginBottom: 16, height: 8 }}>
            <div style={s.weeklyFill((milestoneDone / milestoneTotal) * 100, "#10b981")} />
          </div>
          {MILESTONES.map(m => (
            <div key={m.key} onClick={() => toggleMilestone(m.key)} style={s.milestoneRow}>
              <div style={s.checkbox(data.milestones[m.key])}>{data.milestones[m.key] && "✓"}</div>
              <span style={s.milestoneText(data.milestones[m.key])}>{m.label}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: 24, paddingBottom: 20 }}>
        <div style={{ fontSize: 11, color: "#475569" }}>
          Started: {new Date(data.startDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </div>
        <button onClick={resetStartDate} style={s.resetBtn}>Reset Start Date to Today</button>
      </div>
    </div>
  );
}