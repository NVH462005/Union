
import { openDatabase } from '../database/db.mjs';
import { hashPassword } from './password.mjs';

const db = openDatabase();

try {
    const email = 'demo@sis.hust.edu.vn';
    const password = 'UnionDemo123';

    const existingUser = db.prepare(`
        SELECT id FROM users WHERE email = ?
    `).get(email);

    if (existingUser) {
        console.log('Demo user already exists!');
    } else {
        const passwordHash = hashPassword(password);

        db.prepare(`
            INSERT INTO users (
                email,
                password_hash,
                full_name,
                faculty,
                academic_year,
                courses,
                interest_tags
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            email,
            passwordHash,
            'Sinh vien Demo',
            'SoICT',
            'K68',
            JSON.stringify(['ITSS2', 'Cong nghe Web']),
            JSON.stringify(['Lap trinh', 'Game', 'Am nhac'])
        );

        console.log('Demo user created successfully!');
    }

    const users = db.prepare(`
        SELECT id, email, full_name, faculty, academic_year
        FROM users
    `).all();

    console.table(users);

} finally {
    db.close();
}
