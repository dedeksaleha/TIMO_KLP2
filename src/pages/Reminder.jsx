
import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/Reminder.css";

const API_URL = "http://localhost:3000/api/reminders";

const emptyForm = {
  task: "",
  course: "",
  deadline: "",
  startTime: "",
  endTime: "",
  priority: "Sedang",
  status: "Belum Selesai",
};

// Mengubah format data database menjadi format tampilan
function mapReminder(item) {
  return {
    id: item.id,
    task: item.title,
    course: item.course || "",
    deadline: item.deadline,
    startTime: item.start_time || "",
    endTime: item.end_time || "",
    priority:
      item.priority === "medium" ? "Sedang" :
      item.priority === "high" ? "Tinggi" :
      item.priority === "low" ? "Rendah" :
      item.priority,
    status:
      item.status === "pending" ? "Belum Selesai" :
      item.status === "in_progress" ? "Dalam Proses" :
      item.status === "completed" ? "Selesai" :
      item.status,
  };
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Reminder() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [priorityFilter, setPriorityFilter] = useState("Semua Prioritas");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  // Mengambil reminder dari database
  const loadTasks = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(API_URL, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Sesi login berakhir. Silakan login kembali."
            : "Gagal mengambil data reminder."
        );
      }

      const data = await response.json();
      setTasks(data.map(mapReminder));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Filter pencarian dan kategori
  const filteredTasks = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return tasks.filter((task) => {
      const matchesSearch =
        task.task.toLowerCase().includes(keyword) ||
        task.course.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "Semua Status" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "Semua Prioritas" ||
        task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  // Statistik tugas
  const completed = tasks.filter(
    (task) => task.status === "Selesai"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "Dalam Proses"
  ).length;

  const unfinished = tasks.filter(
    (task) => task.status === "Belum Selesai"
  ).length;

  // Membuka modal tambah tugas
  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  // Membuka modal edit tugas
  function openEditModal(task) {
    setEditingId(task.id);

    setForm({
      task: task.task,
      course: task.course,
      deadline: task.deadline,
      startTime: task.startTime || "",
      endTime: task.endTime || "",
      priority: task.priority,
      status: task.status,
    });

    setModalOpen(true);
  }

  // Menambahkan atau memperbarui tugas
  async function handleSubmit(event) {
    event.preventDefault();

    // Jam boleh dikosongkan jika tugas hanya memiliki deadline.
    // Namun, jika salah satu diisi, keduanya wajib diisi dan jam selesai harus setelah jam mulai.
    if ((form.startTime && !form.endTime) || (!form.startTime && form.endTime)) {
      setError("Isi jam mulai dan jam selesai, atau kosongkan keduanya.");
      return;
    }

    if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      setError("Jam selesai harus setelah jam mulai.");
      return;
    }

    try {
      setError("");

      const response = await fetch(
        editingId !== null
          ? `${API_URL}/${editingId}`
          : API_URL,
        {
          method: editingId !== null ? "PUT" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: form.task,
            course: form.course,
            deadline: form.deadline,
            start_time: form.startTime || null,
            end_time: form.endTime || null,
            priority: form.priority,
            status: form.status,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menyimpan tugas."
        );
      }

      await loadTasks();

      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    }
  }

  // Mengubah status tugas
  async function toggleStatus(task) {
    const nextStatus =
      task.status === "Selesai"
        ? "Belum Selesai"
        : "Selesai";

    try {
      setError("");

      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.task,
          course: task.course,
          deadline: task.deadline,
          start_time: task.startTime || null,
          end_time: task.endTime || null,
          priority: task.priority,
          status: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengubah status."
        );
      }

      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  // Menghapus tugas
  async function confirmDelete() {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${deleteId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menghapus tugas."
        );
      }

      await loadTasks();
      setDeleteId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="reminder-page">
      <div className="reminder-heading">
        <div>
          <p className="reminder-eyebrow">MANAJEMEN TUGAS</p>
          <h1>Reminder Tugas</h1>
          <p className="reminder-subtitle">
            Atur tugas kuliahmu supaya tidak ada deadline yang terlewat.
          </p>
        </div>

        <button className="reminder-primary-btn" onClick={openAddModal}>
          + Tambah Tugas
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: "red", margin: "12px 0" }}>
          {error}
        </p>
      )}

      <div className="reminder-stats">
        <article className="reminder-stat-card">
          <div className="reminder-stat-icon lavender">▤</div>
          <div>
            <p>Total Tugas</p>
            <strong>{tasks.length}</strong>
          </div>
        </article>

        <article className="reminder-stat-card">
          <div className="reminder-stat-icon green">✓</div>
          <div>
            <p>Tugas Selesai</p>
            <strong>{completed}</strong>
          </div>
        </article>

        <article className="reminder-stat-card">
          <div className="reminder-stat-icon orange">◷</div>
          <div>
            <p>Dalam Proses</p>
            <strong>{inProgress}</strong>
          </div>
        </article>

        <article className="reminder-stat-card">
          <div className="reminder-stat-icon pink">!</div>
          <div>
            <p>Belum Selesai</p>
            <strong>{unfinished}</strong>
          </div>
        </article>
      </div>

      <div className="reminder-list-card">
        <div className="reminder-list-heading">
          <div>
            <h2>Daftar Tugas</h2>
            <p>Pantau dan kelola semua tugas kuliahmu.</p>
          </div>

          <span className="reminder-count">
            {filteredTasks.length} tugas
          </span>
        </div>

        <div className="reminder-toolbar">
          <label className="reminder-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Cari nama tugas atau mata kuliah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>Semua Status</option>
            <option>Belum Selesai</option>
            <option>Dalam Proses</option>
            <option>Selesai</option>
          </select>

          <select
            aria-label="Filter prioritas"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option>Semua Prioritas</option>
            <option>Tinggi</option>
            <option>Sedang</option>
            <option>Rendah</option>
          </select>
        </div>

        <div className="reminder-table-wrap">
          <table className="reminder-table">
            <thead>
              <tr>
                <th>Tugas / Mata Kuliah</th>
                <th>Deadline</th>
                <th>Prioritas</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="reminder-empty">
                    Memuat data tugas...
                  </td>
                </tr>
              ) : filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div className="reminder-task-name">
                        {task.task}
                      </div>
                      <div className="reminder-course">
                        {task.course}
                      </div>
                    </td>

                    <td className="reminder-date">
                      {formatDate(task.deadline)}
                      {task.startTime && task.endTime && (
                        <div className="reminder-course">
                          {task.startTime} – {task.endTime}
                        </div>
                      )}
                    </td>

                    <td>
                      <span
                        className={`reminder-badge priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`reminder-badge status-${task.status.toLowerCase().replaceAll(" ", "-")}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>
                      <div className="reminder-actions">
                        <button
                          className="reminder-action complete"
                          title="Ubah status"
                          onClick={() => toggleStatus(task)}
                        >
                          ✓
                        </button>

                        <button
                          className="reminder-action edit"
                          title="Edit tugas"
                          onClick={() => openEditModal(task)}
                        >
                          ✎
                        </button>

                        <button
                          className="reminder-action delete"
                          title="Hapus tugas"
                          onClick={() => setDeleteId(task.id)}
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="reminder-empty">
                    {tasks.length === 0
                      ? "Belum ada tugas. Yuk, tambahkan tugas pertamamu!"
                      : "Tidak ada tugas yang cocok dengan pencarian atau filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="reminder-table-note">
          Klik tanda centang untuk mengubah status tugas menjadi selesai atau belum selesai.
        </p>
      </div>

      {modalOpen && (
        <div className="reminder-modal-backdrop">
          <section
            className="reminder-modal"
            role="dialog"
            aria-modal="true"
          >
            <div className="reminder-modal-heading">
              <div>
                <p className="reminder-eyebrow">
                  {editingId !== null ? "PERBARUI TUGAS" : "TUGAS BARU"}
                </p>

                <h2>
                  {editingId !== null ? "Edit Tugas" : "Tambah Tugas"}
                </h2>
              </div>

              <button
                className="reminder-close-btn"
                onClick={() => setModalOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Nama tugas
                <input
                  required
                  value={form.task}
                  onChange={(e) =>
                    setForm({ ...form, task: e.target.value })
                  }
                  placeholder="Contoh: Laporan praktikum"
                />
              </label>

              <label>
                Mata kuliah
                <input
                  required
                  value={form.course}
                  onChange={(e) =>
                    setForm({ ...form, course: e.target.value })
                  }
                  placeholder="Contoh: POPL A"
                />
              </label>

              <label>
                Deadline
                <input
                  required
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                />
              </label>

              <div className="reminder-form-row">
                <label>
                  Jam Mulai <span style={{ color: "#888" }}>(opsional)</span>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                  />
                </label>

                <label>
                  Jam Selesai <span style={{ color: "#888" }}>(opsional)</span>
                  <input
                    type="time"
                    min={form.startTime || undefined}
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="reminder-form-row">
                <label>
                  Prioritas
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                  >
                    <option>Tinggi</option>
                    <option>Sedang</option>
                    <option>Rendah</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Belum Selesai</option>
                    <option>Dalam Proses</option>
                    <option>Selesai</option>
                  </select>
                </label>
              </div>

              <div className="reminder-modal-actions">
                <button
                  type="button"
                  className="reminder-secondary-btn"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </button>

                <button type="submit" className="reminder-primary-btn">
                  {editingId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Tugas"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteId !== null && (
        <div className="reminder-modal-backdrop">
          <section
            className="reminder-modal reminder-delete-modal"
            role="dialog"
            aria-modal="true"
          >
            <div className="reminder-delete-icon">!</div>

            <h2>Hapus tugas ini?</h2>
            <p>Tugas yang dihapus tidak dapat dikembalikan.</p>

            <div className="reminder-modal-actions">
              <button
                className="reminder-secondary-btn"
                onClick={() => setDeleteId(null)}
              >
                Batal
              </button>

              <button
                className="reminder-danger-btn"
                onClick={confirmDelete}
              >
                Ya, Hapus
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
