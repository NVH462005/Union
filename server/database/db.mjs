
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dataDir = new URL('../../data/', import.meta.url);

const defaultDbPath = fileURLToPath(
    new URL('union.db', dataDir)
);

export function openDatabase(dbPath = defaultDbPath) {
    if (dbPath === defaultDbPath) {
        mkdirSync(dataDir, { recursive: true });
    }

    const db = new DatabaseSync(dbPath);

    try {
        db.exec('PRAGMA foreign_keys = ON');

        const schema = readFileSync(
            new URL('./schema.sql', import.meta.url),
            'utf8'
        );

        db.exec(schema);

        // Cap nhat Database cu ma khong mat du lieu
        const columns = db.prepare(
            'PRAGMA table_info(users)'
        ).all().map(column => column.name);

        if (!columns.includes('avatar')) {
            db.exec(`
                ALTER TABLE users
                ADD COLUMN avatar TEXT NOT NULL DEFAULT ''
            `);
        }

        if (!columns.includes('bio')) {
            db.exec(`
                ALTER TABLE users
                ADD COLUMN bio TEXT NOT NULL DEFAULT ''
            `);
        }

        if (!columns.includes('purposes')) {
            db.exec(`
                ALTER TABLE users
                ADD COLUMN purposes TEXT NOT NULL DEFAULT '[]'
            `);
        }

        return db;

    } catch (error) {
        db.close();
        throw error;
    }
}
