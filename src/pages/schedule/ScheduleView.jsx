
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertCircle,
  CalendarClock,
} from "lucide-react";

import "./Schedule.css";

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

// Pengaturan tampilan kalender mingguan
const START_HOUR = 0;
const END_HOUR = 23;
const HOUR_HEIGHT = 64;

const calendarHours = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, index) => START_HOUR + index
);

// Mengubah tanggal menjadi format YYYY-MM-DD
function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function getWeekDates(date) {
  const start = new Date(date);
  const day = (start.getDay() + 6) % 7;

  start.setDate(start.getDate() - day);

  return Array.from({ length: 7 }, (_, index) => {
    const result = new Date(start);
    result.setDate(start.getDate() + index);
    return result;
  });
}

// Format tanggal untuk daftar tugas
function formatDate(dateString) {
  if (!dateString) return "-";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

// Format jam HH:mm
function formatTime(time) {
  if (!time) return "";

  const [hour, minute] = time.split(":");

  return `${hour.padStart(2, "0")}:${minute}`;
}

// Menghitung posisi dan tinggi kartu berdasarkan durasi tugas
function getEventPosition(event) {
  if (!event.startTime || !event.endTime) {
    return { top: 0, height: 0 };
  }

  const [startHour, startMinute] = event.startTime
    .split(":")
    .map(Number);

  const [endHour, endMinute] = event.endTime
    .split(":")
    .map(Number);

  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;

  // Mencegah jadwal dengan rentang waktu tidak valid
  if (
    Number.isNaN(start) ||
    Number.isNaN(end) ||
    end <= start
  ) {
    return { top: 0, height: 0 };
  }

  const calendarStart = START_HOUR * 60;
  const calendarEnd = END_HOUR * 60;

  // Membatasi kartu agar tetap berada di area kalender
  const visibleStart = Math.max(start, calendarStart);
  const visibleEnd = Math.min(end, calendarEnd);

  if (visibleEnd <= visibleStart) {
    return { top: 0, height: 0 };
  }

  return {
    top:
      ((visibleStart - calendarStart) / 60) *
      HOUR_HEIGHT,

    height:
      ((visibleEnd - visibleStart) / 60) *
      HOUR_HEIGHT,
  };
}

// Menentukan kategori tugas berdasarkan status dan deadline
function getTaskCategory(task) {
  const status = String(task.status || "")
    .toLowerCase()
    .trim();

  if (
    status === "selesai" ||
    status === "completed"
  ) {
    return "selesai";
  }

  const today = dateKey(new Date());

  if (task.date && task.date < today) {
    return "terlambat";
  }

  return "mendatang";
}

// Label kategori tugas
function getCategoryLabel(category) {
  const labels = {
    terlambat: "Terlambat",
    mendatang: "Mendatang",
    selesai: "Selesai",
  };

  return labels[category];
}

// Label status tugas
function getStatusLabel(status) {
  const normalized = String(status || "")
    .toLowerCase()
    .trim();

  if (
    normalized === "pending" ||
    normalized === "belum selesai"
  ) {
    return "Belum Selesai";
  }

  if (
    normalized === "in_progress" ||
    normalized === "dalam proses"
  ) {
    return "Dalam Proses";
  }

  if (
    normalized === "completed" ||
    normalized === "selesai"
  ) {
    return "Selesai";
  }

  return status || "Belum Selesai";
}

// ========================================
// MINI CALENDAR
// ========================================

function MiniCalendar({
  selectedDate,
  onSelectDate,
  events,
}) {
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const cells = [
    ...Array(offset).fill(null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ];

  function changeMonth(direction) {
    onSelectDate(
      new Date(year, month + direction, 1)
    );
  }

  return (
    <div className="schedule-mini">
      <div className="schedule-mini-header">
        <h3>
          {selectedDate.toLocaleDateString("id-ID", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <div className="schedule-mini-navigation">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Bulan berikutnya"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="schedule-mini-grid">
        {days.map((day) => (
          <span
            className="schedule-mini-day"
            key={day}
          >
            {day}
          </span>
        ))}

        {cells.map((day, index) => {
          if (!day) {
            return <span key={`empty-${index}`} />;
          }

          const cellDate = new Date(year, month, day);
          const key = dateKey(cellDate);

          const isSelected =
            key === dateKey(selectedDate);

          const isToday =
            key === dateKey(new Date());

          const hasEvent = events.some(
            (event) => event.date === key
          );

          return (
            <button
              key={key}
              type="button"
              className={[
                isSelected
                  ? "schedule-mini-active"
                  : "",
                isToday
                  ? "schedule-mini-today"
                  : "",
              ].join(" ")}
              onClick={() => onSelectDate(cellDate)}
            >
              {day}

              {hasEvent && (
                <span className="schedule-date-dot" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ========================================
// WEEKLY CALENDAR
// ========================================

function WeeklyCalendar({
  weekDates,
  selectedDate,
  events,
}) {
  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selectedDate);

  return (
    <div className="schedule-week-scroll">
      <div className="schedule-week">

        {/* Header tanggal dan hari */}
        <div className="schedule-week-head">
          <div className="schedule-time-header-label" />

          {weekDates.map((date, index) => {
            const key = dateKey(date);

            return (
              <div
                key={key}
                className={[
                  "schedule-day-header",
                  key === selectedKey
                    ? "schedule-current-day"
                    : "",
                  key === todayKey
                    ? "schedule-today-header"
                    : "",
                ].join(" ")}
              >
                <strong>{date.getDate()}</strong>
                <span>{days[index]}</span>
              </div>
            );
          })}
        </div>

        {/* Grid kalender berdasarkan jam */}
        <div className="schedule-time-grid">

          {/* Label jam di sebelah kiri */}
          <div className="schedule-time-labels">
            {calendarHours.map((hour) => (
              <div
                className="schedule-time-label"
                key={hour}
                style={{
                  top:
                    (hour - START_HOUR) *
                    HOUR_HEIGHT,
                }}
              >
                {String(hour).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Kolom kalender untuk setiap hari */}
          {weekDates.map((date) => {
            const key = dateKey(date);

            const timedEvents = events.filter(
              (event) =>
                event.date === key &&
                event.startTime &&
                event.endTime
            );

            return (
              <div
                className="schedule-time-column"
                key={key}
              >
                {timedEvents.map((event) => {
                  const category =
                    getTaskCategory(event);

                  const position =
                    getEventPosition(event);

                  if (position.height <= 0) {
                    return null;
                  }

                  return (
                    <article
                      key={event.id}
                      className={`schedule-time-event ${category}`}
                      style={{
                        top: position.top,
                        height: position.height,
                      }}
                      title={`${event.title}: ${formatTime(
                        event.startTime
                      )} - ${formatTime(event.endTime)}`}
                    >
                      <strong>{event.title}</strong>

                      <span>
                        {event.type || "Tugas"}
                      </span>

                      <small>
                        <Clock3 size={12} />

                        {formatTime(event.startTime)}
                        {" - "}
                        {formatTime(event.endTime)}
                      </small>

                      <small className="schedule-event-category">
                        {getCategoryLabel(category)}
                      </small>
                    </article>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ========================================
// DAFTAR TUGAS
// ========================================

function TaskGroup({
  title,
  category,
  events,
  icon: Icon,
}) {
  return (
    <section
      className={`schedule-task-group ${category}`}
    >
      <div className="schedule-task-group-header">
        <div className="schedule-task-group-title">
          <Icon size={16} />
          <h4>{title}</h4>
        </div>

        <span className="schedule-task-count">
          {events.length}
        </span>
      </div>

      {events.length === 0 ? (
        <p className="schedule-group-empty">
          Tidak ada tugas.
        </p>
      ) : (
        events.map((event) => (
          <article
            className="schedule-task-item"
            key={event.id}
          >
            <div className="schedule-task-item-info">
              <strong>{event.title}</strong>

              <span>
                {event.type || "Tugas"}
              </span>

              <small>
                Deadline: {formatDate(event.date)}
              </small>

              {event.startTime && event.endTime && (
                <small>
                  <Clock3 size={12} />
                  {formatTime(event.startTime)}
                  {" - "}
                  {formatTime(event.endTime)}
                </small>
              )}
            </div>

            <span
              className={`schedule-task-status ${category}`}
            >
              {getStatusLabel(event.status)}
            </span>
          </article>
        ))
      )}
    </section>
  );
}

// Mengelompokkan tugas berdasarkan kategori
function UpcomingEvents({ events }) {
  const categorizedEvents = {
    terlambat: [],
    mendatang: [],
    selesai: [],
  };

  events.forEach((event) => {
    const category = getTaskCategory(event);

    categorizedEvents[category].push(event);
  });

  Object.values(categorizedEvents).forEach(
    (group) => {
      group.sort((a, b) =>
        (a.date || "").localeCompare(b.date || "")
      );
    }
  );

  return (
    <div className="schedule-upcoming">
      <div className="schedule-upcoming-header">
        <h3>Daftar Tugas</h3>
        <Clock3 size={16} color="#7660e8" />
      </div>

      <TaskGroup
        title="Terlambat"
        category="terlambat"
        events={categorizedEvents.terlambat}
        icon={AlertCircle}
      />

      <TaskGroup
        title="Mendatang"
        category="mendatang"
        events={categorizedEvents.mendatang}
        icon={CalendarClock}
      />

      <TaskGroup
        title="Selesai"
        category="selesai"
        events={categorizedEvents.selesai}
        icon={CheckCircle2}
      />
    </div>
  );
}

// ========================================
// HALAMAN SCHEDULE
// ========================================

export default function ScheduleView({
  selectedDate,
  events = [],
  loading = false,
  error = "",
  onChangeWeek,
  onToday,
  onSelectDate,
}) {
  const weekDates = getWeekDates(selectedDate);

  const weekStart = weekDates[0].toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "short",
    }
  );

  const weekEnd = weekDates[6].toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <div className="schedule-page">

      {/* Header halaman */}
      <header className="schedule-header">
        <div>
          <h1>Schedule</h1>
          <p>
            Kelola jadwal akademik dan kegiatan kamu
          </p>
        </div>

        <CalendarDays
          size={22}
          color="#7660e8"
        />
      </header>

      <div className="schedule-panel">

        {/* Navigasi kalender */}
        <div className="schedule-toolbar">
          <button
            type="button"
            onClick={onToday}
          >
            Hari Ini
          </button>

          <button
            type="button"
            onClick={() => onChangeWeek(-1)}
            aria-label="Minggu sebelumnya"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            onClick={() => onChangeWeek(1)}
            aria-label="Minggu berikutnya"
          >
            <ChevronRight size={17} />
          </button>

          <strong>
            {weekStart} – {weekEnd}
          </strong>
        </div>

        {/* Pesan error */}
        {error && (
          <div className="schedule-error">
            {error}
          </div>
        )}

        {/* Konten kalender */}
        {loading ? (
          <p className="schedule-empty">
            Memuat data tugas...
          </p>
        ) : (
          <div className="schedule-content">

            <div className="schedule-main">
              <WeeklyCalendar
                weekDates={weekDates}
                selectedDate={selectedDate}
                events={events}
              />
            </div>

            {/* Sidebar kanan */}
            <aside className="schedule-right">
              <MiniCalendar
                selectedDate={selectedDate}
                onSelectDate={onSelectDate}
                events={events}
              />

              <UpcomingEvents events={events} />
            </aside>

          </div>
        )}
      </div>
    </div>
  );
}
