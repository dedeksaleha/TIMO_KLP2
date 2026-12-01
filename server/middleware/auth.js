import jwt from 'jsonwebtoken';

export default function authenticate(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: 'Silakan login terlebih dahulu'
        });
    }

    try {
        req.user = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        next();
    } catch {
        res.status(401).json({
            message: 'Sesi tidak valid atau sudah berakhir'
        });
    }
}