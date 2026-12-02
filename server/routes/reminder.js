
import express from 'express';
import db from '../database.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Menambahkan kolom waktu jika belum tersedia
// Data reminder lama tetap aman.
const columns = db.prepare(`
    PRAGMA table_info(reminders)
`).all();

if (!columns.some((column) => column.name === 'start_time')) {
    db.exec(`
        ALTER TABLE reminders
        ADD COLUMN start_time TEXT
    `);
}

if (!columns.some((column) => column.name === 'end_time')) {
    db.exec(`
        ALTER TABLE reminders
        ADD COLUMN end_time TEXT
    `);
}

// Validasi format dan rentang jam
function validateTime(startTime, endTime) {
    if (!startTime && !endTime) {
        return null;
    }

    if (!startTime || !endTime) {
        return 'Jam mulai dan jam selesai harus diisi.';
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
        return 'Format jam tidak valid.';
    }

    if (endTime <= startTime) {
        return 'Jam selesai harus setelah jam mulai.';
    }

    return null;
}

// GET - Menampilkan reminder milik pengguna yang login
router.get('/', (req, res) => {
    const reminders = db.prepare(`
        SELECT *
        FROM reminders
        WHERE user_id = ?
        ORDER BY deadline, start_time
    `).all(req.user.id);

    res.json(reminders);
});

// POST - Menambahkan reminder
router.post('/', (req, res) => {
    const {
        title,
        course,
        deadline,
        start_time,
        end_time,
        priority,
        status
    } = req.body;

    if (!title || !deadline) {
        return res.status(400).json({
            message: 'Nama tugas dan deadline wajib diisi.'
        });
    }

    const timeError = validateTime(start_time, end_time);

    if (timeError) {
        return res.status(400).json({
            message: timeError
        });
    }

    const result = db.prepare(`
        INSERT INTO reminders (
            user_id,
            title,
            course,
            deadline,
            start_time,
            end_time,
            priority,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        req.user.id,
        title,
        course || '',
        deadline,
        start_time || null,
        end_time || null,
        priority || 'Sedang',
        status || 'Belum Selesai'
    );

    res.status(201).json({
        message: 'Reminder berhasil ditambahkan',
        id: Number(result.lastInsertRowid)
    });
});

// PUT - Mengedit reminder
router.put('/:id', (req, res) => {
    const {
        title,
        course,
        deadline,
        start_time,
        end_time,
        priority,
        status
    } = req.body;

    if (!title || !deadline) {
        return res.status(400).json({
            message: 'Nama tugas dan deadline wajib diisi.'
        });
    }

    const timeError = validateTime(start_time, end_time);

    if (timeError) {
        return res.status(400).json({
            message: timeError
        });
    }

    const result = db.prepare(`
        UPDATE reminders
        SET
            title = ?,
            course = ?,
            deadline = ?,
            start_time = ?,
            end_time = ?,
            priority = ?,
            status = ?
        WHERE id = ? AND user_id = ?
    `).run(
        title,
        course || '',
        deadline,
        start_time || null,
        end_time || null,
        priority || 'Sedang',
        status || 'Belum Selesai',
        req.params.id,
        req.user.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Reminder tidak ditemukan.'
        });
    }

    res.json({
        message: 'Reminder berhasil diperbarui.'
    });
});

// DELETE - Menghapus reminder
router.delete('/:id', (req, res) => {
    const result = db.prepare(`
        DELETE FROM reminders
        WHERE id = ? AND user_id = ?
    `).run(
        req.params.id,
        req.user.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Reminder tidak ditemukan.'
        });
    }

    res.json({
        message: 'Reminder berhasil dihapus.'
    });
});

export default router;
