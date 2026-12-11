
import {
    randomBytes,
    createHash
} from 'node:crypto';

// Token co thoi han 24 gio
const TOKEN_LIFETIME = 24 * 60 * 60 * 1000;

// Bam token
function hashToken(token) {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

// Tao token dang nhap
export function createToken(db, userId) {
    const token = randomBytes(32).toString('hex');

    const tokenHash = hashToken(token);

    const expiresAt = Date.now() + TOKEN_LIFETIME;

    db.prepare(`
        INSERT INTO sessions
        (user_id, token_hash, expires_at)
        VALUES (?, ?, ?)
    `).run(userId, tokenHash, expiresAt);

    return token;
}

// Kiem tra token
export function verifyToken(db, token) {
    if (typeof token !== 'string' ||
        !/^[a-f0-9]{64}$/.test(token)) {
        return null;
    }

    const session = db.prepare(`
        SELECT user_id
        FROM sessions
        WHERE token_hash = ?
          AND expires_at > ?
    `).get(hashToken(token), Date.now());

    return session ? session.user_id : null;
}
