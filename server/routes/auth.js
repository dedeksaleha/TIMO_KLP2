import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../database.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            message: 'Data tidak valid. Password minimal 8 karakter.'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = db.prepare(
        'SELECT id FROM users WHERE email = ?'
    ).get(normalizedEmail);

    if (existingUser) {
        return res.status(409).json({
            message: 'Email sudah terdaftar'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.prepare(`
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `).run(name.trim(), normalizedEmail, hashedPassword);

    res.status(201).json({
        message: 'Register berhasil'
    });
});

// LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (typeof email !== 'string' ||
        typeof password !== 'string') {
        return res.status(400).json({
            message: 'Email dan password wajib diisi'
        });
    }

    const user = db.prepare(
        'SELECT * FROM users WHERE email = ?'
    ).get(email.trim().toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
            message: 'Email atau password salah'
        });
    }

    const token = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
        message: 'Login berhasil',
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

// INFORMASI PENGGUNA
router.get('/me', authenticate, (req, res) => {
    const user = db.prepare(`
        SELECT id, name, email FROM users WHERE id = ?
    `).get(req.user.id);

    if (!user) {
        return res.status(401).json({
            message: 'Pengguna tidak ditemukan'
        });
    }

    res.json(user);
});

// LOGOUT
router.post('/logout', (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'lax'
    });

    res.json({
        message: 'Logout berhasil'
    });
});

export default router;