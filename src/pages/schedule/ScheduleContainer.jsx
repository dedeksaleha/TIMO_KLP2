
import { useCallback, useEffect, useState } from "react";
import ScheduleView from "./ScheduleView";

const API_URL = "http://localhost:3000/api/reminders";

// Mengubah data Reminder menjadi format event Schedule
function mapReminderToEvent(item) {
  let color = "purple";

  if (
    item.priority === "Tinggi" ||
    item.priority === "high"
  ) {
    color = "pink";
  } else if (
    item.priority === "Rendah" ||
    item.priority === "low"
  ) {
    color = "blue";
  }

  // Menyesuaikan status dari database
  const status =
    item.status === "pending"
      ? "Belum Selesai"
      : item.status === "in_progress"
        ? "Dalam Proses"
        : item.status === "completed"
          ? "Selesai"
          : item.status;

  // Mengambil jam mulai dan selesai dari Reminder
  const startTime = item.start_time || "";
  const endTime = item.end_time || "";

  // Memastikan kedua jam tersedia
  const hasTime = Boolean(startTime && endTime);

  return {
    id: item.id,
    title: item.title,
    type: item.course || "Tugas",
    date: item.deadline,
    priority: item.priority,
    status,
    color,

    // Informasi waktu untuk kalender
    startTime,
    endTime,

    // Tugas tanpa jam masuk ke baris Deadline
    allDay: !hasTime,
  };
}

export default function ScheduleContainer() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil data Reminder dari backend
  const loadEvents = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(API_URL, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Sesi login berakhir. Silakan login kembali."
            : "Gagal mengambil data tugas dari Reminder."
        );
      }

      const data = await response.json();

      // Mengubah data Reminder menjadi event Schedule
      setEvents(data.map(mapReminderToEvent));

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // Navigasi kalender mingguan
  function changeWeek(direction) {
    setSelectedDate((previousDate) => {
      const nextDate = new Date(previousDate);

      nextDate.setDate(
        nextDate.getDate() + direction * 7
      );

      return nextDate;
    });
  }

  return (
    <ScheduleView
      selectedDate={selectedDate}
      events={events}
      loading={loading}
      error={error}
      onChangeWeek={changeWeek}
      onToday={() => setSelectedDate(new Date())}
      onSelectDate={setSelectedDate}
    />
  );
}
