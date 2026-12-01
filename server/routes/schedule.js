import express from 'express';
import db from '../database.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();

// Semua API Schedule membutuhkan login
router.use(authenticate);

// GET - Menampilkan jadwal
router.get('/', (req, res) => {
    const schedules = db.prepare(`
        SELECT * FROM schedules
        WHERE user_id = ?
        ORDER BY date, start_time
    `).all(req.user.id);

    res.json(schedules);
});

// POST - Menambahkan jadwal
router.post('/', (req, res) => {
    const { title, date, start_time, end_time, category } = req.body;

    if (!title || !date || !start_time || !end_time) {
        return res.status(400).json({
            message: 'Data jadwal belum lengkap'
        });
    }

    if (end_time <= start_time) {
        return res.status(400).json({
            message: 'Jam selesai harus setelah jam mulai'
        });
    }

    const result = db.prepare(`
        INSERT INTO schedules
        (user_id, title, date, start_time, end_time, category)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        req.user.id, title, date,
        start_time, end_time, category || 'General'
    );

    res.status(201).json({
        message: 'Jadwal berhasil ditambahkan',
        id: Number(result.lastInsertRowid)
    });
});

// PUT - Mengedit jadwal
router.put('/:id', (req, res) => {
    const { title, date, start_time, end_time, category } = req.body;

    if (!title || !date || !start_time || !end_time) {
        return res.status(400).json({
            message: 'Data jadwal belum lengkap'
        });
    }

    if (end_time <= start_time) {
        return res.status(400).json({
            message: 'Jam selesai harus setelah jam mulai'
        });
    }

    const result = db.prepare(`
        UPDATE schedules
        SET title = ?, date = ?, start_time = ?,
            end_time = ?, category = ?
        WHERE id = ? AND user_id = ?
    `).run(
        title, date, start_time, end_time,
        category || 'General', req.params.id, req.user.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Jadwal tidak ditemukan'
        });
    }

    res.json({ message: 'Jadwal berhasil diperbarui' });
});

// DELETE - Menghapus jadwal
router.delete('/:id', (req, res) => {
    const result = db.prepare(`
        DELETE FROM schedules
        WHERE id = ? AND user_id = ?
    `).run(req.params.id, req.user.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Jadwal tidak ditemukan'
        });
    }

    res.json({ message: 'Jadwal berhasil dihapus' });
});

export default router;