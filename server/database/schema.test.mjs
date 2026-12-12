
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

// Tao Database tam de kiem thu
const db = new DatabaseSync(':memory:');

try {
    const schema = readFileSync(
        new URL('./schema.sql', import.meta.url),
        'utf8'
    );

    db.exec(schema);

    // Test 1: Them hai sinh vien
    const addUser = db.prepare(`
        INSERT INTO users
        (email, password_hash, full_name)
        VALUES (?, ?, ?)
    `);

    addUser.run(
        'test1@sis.hust.edu.vn',
        'test-only',
        'Sinh vien 1'
    );

    addUser.run(
        'test2@sis.hust.edu.vn',
        'test-only',
        'Sinh vien 2'
    );

    assert.equal(
        db.prepare('SELECT COUNT(*) AS n FROM users').get().n,
        2
    );

    console.log('PASS 1: Create users');

    // Test 2: Khong cho trung email
    assert.throws(() => addUser.run(
        'test1@sis.hust.edu.vn',
        'test-only',
        'Duplicate user'
    ));

    console.log('PASS 2: Prevent duplicate email');

    // Test 3: Tao quan he ket ban
    db.exec(`
        INSERT INTO friendships
        (requester_id, receiver_id)
        VALUES (1, 2)
    `);

    assert.equal(
        db.prepare('SELECT COUNT(*) AS n FROM friendships').get().n,
        1
    );

    console.log('PASS 3: Create friendship');

    // Test 4: Khong cho ket ban voi chinh minh
    assert.throws(() => db.exec(`
        INSERT INTO friendships
        (requester_id, receiver_id)
        VALUES (1, 1)
    `));

    console.log('PASS 4: Prevent self-friendship');

    // Test 5: Khong cho trung quan he ket ban
    assert.throws(() => db.exec(`
        INSERT INTO friendships
        (requester_id, receiver_id)
        VALUES (2, 1)
    `));

    console.log('PASS 5: Prevent duplicate friendship');

    // Test 6: Tao phong tro chuyen
    db.exec(`
        INSERT INTO chat_rooms
        (user1_id, user2_id)
        VALUES (1, 2)
    `);

    assert.equal(
        db.prepare('SELECT COUNT(*) AS n FROM chat_rooms').get().n,
        1
    );

    console.log('PASS 6: Create chat room');

    // Test 7: Kiem tra khoa ngoai
    assert.throws(() => db.exec(`
        INSERT INTO chat_rooms
        (user1_id, user2_id)
        VALUES (1, 999)
    `));

    console.log('PASS 7: Validate foreign keys');

    // Test 8: Kiem tra trang thai khong hop le
    assert.throws(() => db.exec(`
        UPDATE chat_rooms
        SET status = 'invalid'
        WHERE id = 1
    `));

    console.log('PASS 8: Validate room status');

    console.log('\nAll 8 database tests passed!');

} finally {
    db.close();
}
