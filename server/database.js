
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const dbPath = fileURLToPath(new URL('./timo.db', import.meta.url));
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON');

// Tabel pengguna
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
`);

// Tabel jadwal
db.exec(`
    CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        category TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`);

// Tabel reminder
db.exec(`
    CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        deadline TEXT NOT NULL,
        priority TEXT DEFAULT 'medium',
        status TEXT DEFAULT 'pending',
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`);

// Tambahkan kolom course jika belum tersedia
const reminderColumns = db.prepare(
    "PRAGMA table_info(reminders)"
).all();

const hasCourseColumn = reminderColumns.some(
    column => column.name === 'course'
);

if (!hasCourseColumn) {
    db.exec(`
        ALTER TABLE reminders
        ADD COLUMN course TEXT NOT NULL DEFAULT ''
    `);
}

console.log('Database SQLite berhasil disiapkan');

export default db;
