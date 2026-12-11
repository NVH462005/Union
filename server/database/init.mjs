
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Tao thu muc luu Database
const dataDir = new URL('../../data/', import.meta.url);
mkdirSync(dataDir, { recursive: true });

// Xac dinh duong dan file Database
const dbPath = fileURLToPath(
    new URL('union.db', dataDir)
);

// Ket noi voi SQLite
const db = new DatabaseSync(dbPath);

try {
    // Doc noi dung file schema.sql
    const schema = readFileSync(
        new URL('./schema.sql', import.meta.url),
        'utf8'
    );

    // Thuc thi cac cau lenh SQL
    db.exec(schema);

    console.log('Database initialized successfully!');

    // Hien thi danh sach cac bang
    const tables = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name NOT LIKE 'sqlite_%'
        ORDER BY name
    `).all();

    console.table(tables);

} finally {
    // Dong ket noi Database
    db.close();
}
