
import express from 'express';
import db from '../database.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// GET - Menampilkan reminder milik pengguna yang login
router.get('/', (req, res) => {
    const reminders = db.prepare(`
        SELECT * FROM reminders
        WHERE user_id = ?
        ORDER BY deadline
    `).all(req.user.id);

    res.json(reminders);
});

// POST - Menambahkan reminder
router.post('/', (req, res) => {
    const { title, course, deadline, priority, status } = req.body;

    if (!title || !deadline) {
        return res.status(400).json({
            message: 'Data reminder belum lengkap'
        });
    }

    const result = db.prepare(`
        INSERT INTO reminders
        (user_id, title, course, deadline, priority, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        req.user.id,
        title,
        course || '',
        deadline,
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
    const { title, course, deadline, priority, status } = req.body;

    if (!title || !deadline) {
        return res.status(400).json({
            message: 'Data reminder belum lengkap'
        });
    }

    const result = db.prepare(`
        UPDATE reminders
        SET title = ?, course = ?, deadline = ?, priority = ?, status = ?
        WHERE id = ? AND user_id = ?
    `).run(
        title,
        course || '',
        deadline,
        priority || 'Sedang',
        status || 'Belum Selesai',
        req.params.id,
        req.user.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Reminder tidak ditemukan'
        });
    }

    res.json({
        message: 'Reminder berhasil diperbarui'
    });
});

// DELETE - Menghapus reminder
router.delete('/:id', (req, res) => {
    const result = db.prepare(`
        DELETE FROM reminders
        WHERE id = ? AND user_id = ?
    `).run(req.params.id, req.user.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Reminder tidak ditemukan'
        });
    }

    res.json({
        message: 'Reminder berhasil dihapus'
    });
});

export default router;
