
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/dashboard.css";

const API_URL = "http://localhost:3000/api";

function parseDate(dateValue) {
  if (!dateValue) return null;

  const [year, month, day] = String(dateValue)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function getDateDifference(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.round((date - today) / (1000 * 60 * 60 * 24));
}

function formatDate(date) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDeadlineLabel(date) {
  const difference = getDateDifference(date);

  if (difference < 0) return "Terlambat";
  if (difference === 0) return "Hari ini";
  if (difference === 1) return "Besok";

  return `${difference} hari lagi`;
}

function isCompleted(status) {
  const value = String(status || "").toLowerCase();

  return value === "selesai" || value === "completed";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [reminders, setReminders] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const profileInitials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "U";

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboardData() {
      try {
        const [reminderResponse, scheduleResponse] = await Promise.all([
          fetch(`${API_URL}/reminders`, {
            credentials: "include",
          }),
          fetch(`${API_URL}/schedules`, {
            credentials: "include",
          }),
        ]);

        if (!reminderResponse.ok || !scheduleResponse.ok) {
          throw new Error("Gagal mengambil data Dashboard");
        }

        const reminderData = await reminderResponse.json();
        const scheduleData = await scheduleResponse.json();

        if (isMounted) {
          setReminders(reminderData);
          setSchedules(scheduleData);
        }
      } catch (error) {
        console.error("Dashboard:", error);
      }
    }

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Ringkasan tugas
  const totalTasks = reminders.length;

  const completedTasks = reminders.filter((task) =>
    isCompleted(task.status)
  ).length;

  const unfinishedTasks = totalTasks - completedTasks;

  const progress =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const upcomingDeadlines = reminders.filter((task) => {
    if (isCompleted(task.status)) return false;

    const deadline = parseDate(task.deadline);

    if (!deadline) return false;

    const difference = getDateDifference(deadline);

    return difference >= 0 && difference <= 7;
  }).length;

  // Deadline terdekat
  const nearestTasks = reminders
    .filter((task) => !isCompleted(task.status))
    .map((task) => ({
      ...task,
      deadlineDate: parseDate(task.deadline),
    }))
    .filter((task) => task.deadlineDate)
    .sort((a, b) => a.deadlineDate - b.deadlineDate)
    .slice(0, 4);

  // Jadwal mendatang
  const upcomingSchedules = schedules
    .map((schedule) => ({
      ...schedule,
      scheduleDate: parseDate(schedule.date),
    }))
    .filter((schedule) => {
      if (!schedule.scheduleDate) return false;

      return getDateDifference(schedule.scheduleDate) >= 0;
    })
    .sort((a, b) => {
      const dateDifference = a.scheduleDate - b.scheduleDate;

      if (dateDifference !== 0) return dateDifference;

      return String(a.start_time || "").localeCompare(
        String(b.start_time || "")
      );
    })
    .slice(0, 3);

  // Pencarian tugas dan jadwal
  const searchText = searchQuery.trim().toLowerCase();

  const searchResults = searchText
    ? [
        ...reminders
          .filter((task) =>
            `${task.title || ""} ${task.course || ""}`
              .toLowerCase()
              .includes(searchText)
          )
          .map((task) => ({
            id: `reminder-${task.id}`,
            title: task.title,
            detail: task.course || "Tugas",
            type: "Tugas",
            destination: "/reminder",
          })),

        ...schedules
          .filter((schedule) =>
            `${schedule.title || ""} ${schedule.category || ""}`
              .toLowerCase()
              .includes(searchText)
          )
          .map((schedule) => ({
            id: `schedule-${schedule.id}`,
            title: schedule.title,
            detail: schedule.category || "Jadwal",
            type: "Jadwal",
            destination: "/schedule",
          })),
      ]
    : [];

  const summaryData = [
    {
      title: "Total Tugas",
      value: totalTasks,
      icon: "▤",
      color: "purple",
      note: "Semua tugas akademik",
    },
    {
      title: "Tugas Selesai",
      value: completedTasks,
      icon: "✓",
      color: "blue",
      note: "Tugas sudah dikerjakan",
    },
    {
      title: "Belum Selesai",
      value: unfinishedTasks,
      icon: "⌛",
      color: "pink",
      note: "Masih perlu dikerjakan",
    },
    {
      title: "Deadline Terdekat",
      value: upcomingDeadlines,
      icon: "▦",
      color: "cyan",
      note: "Dalam 7 hari ke depan",
    },
  ];

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Ringkasan aktivitas akademik kamu</p>
        </div>

        <div className="dashboard-actions">
          {/* Kolom pencarian */}
          <div style={{ position: "relative" }}>
            <input
              type="search"
              placeholder="Cari tugas atau jadwal..."
              aria-label="Cari tugas atau jadwal"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            {searchText && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  width: "min(320px, 85vw)",
                  maxHeight: "300px",
                  overflowY: "auto",
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  zIndex: 100,
                  color: "#333",
                }}
              >
                {searchResults.length > 0 ? (
                  searchResults.map((result) => (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => {
                        navigate(result.destination);
                        setSearchQuery("");
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        padding: "12px 14px",
                        border: "none",
                        borderBottom: "1px solid #f0f0f0",
                        background: "white",
                        textAlign: "left",
                        cursor: "pointer",
                        color: "#333",
                      }}
                    >
                      <strong style={{ display: "block" }}>
                        {result.title}
                      </strong>

                      <span
                        style={{
                          fontSize: "12px",
                          color: "#777",
                        }}
                      >
                        {result.type} · {result.detail}
                      </span>
                    </button>
                  ))
                ) : (
                  <p style={{ padding: "12px 14px", margin: 0 }}>
                    Tidak ada hasil pencarian.
                  </p>
                )}
              </div>
            )}
          </div>

          <button className="icon-button" aria-label="Notifikasi">
            ♧
          </button>

          <div
            className="profile-avatar"
            title={user?.name || "User"}
          >
            {profileInitials}
          </div>
        </div>
      </header>

      {/* Ringkasan tugas */}
      <section className="summary-grid">
        {summaryData.map((item) => (
          <article
            className={`summary-card ${item.color}`}
            key={item.title}
          >
            <div className="summary-icon">{item.icon}</div>

            <div>
              <h2>{item.value}</h2>
              <p className="summary-title">{item.title}</p>
              <p className="summary-note">{item.note}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-content">
        {/* Deadline terdekat */}
        <article className="panel deadline-panel">
          <div className="panel-heading">
            <h2>Deadline Terdekat</h2>

            <button
              className="text-button"
              onClick={() => navigate("/reminder")}
            >
              Lihat semua
            </button>
          </div>

          <div className="table-wrapper">
            <table className="deadline-table">
              <thead>
                <tr>
                  <th>Tugas</th>
                  <th>Mata Kuliah</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {nearestTasks.length > 0 ? (
                  nearestTasks.map((task, index) => {
                    const colors = ["blue", "purple", "pink", "cyan"];
                    const color = colors[index % colors.length];

                    return (
                      <tr key={task.id}>
                        <td>
                          <span className={`task-dot ${color}`} />
                          {task.title}
                        </td>

                        <td>{task.course || "-"}</td>

                        <td>{formatDate(task.deadlineDate)}</td>

                        <td>
                          <span className={`status-badge ${color}`}>
                            {getDeadlineLabel(task.deadlineDate)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center" }}>
                      Belum ada deadline mendatang.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <div className="dashboard-side">
          {/* Progress tugas */}
          <article className="panel progress-panel">
            <div className="panel-heading">
              <h2>Progress Tugas</h2>

              <span className="progress-caption">
                {completedTasks} dari {totalTasks}
              </span>
            </div>

            <div className="progress-content">
              <div
                className="progress-ring"
                style={{
                  background: `conic-gradient(#6c5ce7 ${progress}%, #e8eaf0 ${progress}% 100%)`,
                }}
              >
                <div className="progress-ring-inner">
                  <strong>{progress}%</strong>
                </div>
              </div>

              <div className="progress-legend">
                <p>
                  <span className="legend-dot blue" />
                  Selesai <b>{completedTasks}</b>
                </p>

                <p>
                  <span className="legend-dot purple" />
                  Belum selesai <b>{unfinishedTasks}</b>
                </p>
              </div>
            </div>
          </article>

          {/* Jadwal mendatang */}
          <article className="panel upcoming-panel">
            <div className="panel-heading">
              <h2>Jadwal Mendatang</h2>

              <button
                className="text-button"
                onClick={() => navigate("/schedule")}
              >
                Lihat semua
              </button>
            </div>

            {upcomingSchedules.length > 0 ? (
              upcomingSchedules.map((schedule, index) => {
                const colors = ["pink", "blue", "purple"];
                const color = colors[index % colors.length];

                return (
                  <div className="upcoming-item" key={schedule.id}>
                    <div className="date-box">
                      <strong>
                        {schedule.scheduleDate.getDate()}
                      </strong>

                      <span>
                        {schedule.scheduleDate.toLocaleDateString(
                          "id-ID",
                          { month: "short" }
                        )}
                      </span>
                    </div>

                    <div className="upcoming-info">
                      <strong>{schedule.title}</strong>

                      <p>
                        {schedule.start_time || "--:--"} –{" "}
                        {schedule.end_time || "--:--"}
                      </p>
                    </div>

                    <span className={`event-tag ${color}`}>
                      {schedule.category || "Jadwal"}
                    </span>
                  </div>
                );
              })
            ) : (
              <p>Belum ada jadwal mendatang.</p>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}
