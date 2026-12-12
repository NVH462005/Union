import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createProfileApiApp } from './profileApi';
import { StudentProfile } from '../src/types/union';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from './database/db.mjs';
import { hashPassword } from './auth/password.mjs';

async function withServer(
  fn: (baseUrl: string) => Promise<void>,
  databasePath?: string
): Promise<void> {
  const app = createProfileApiApp(undefined, databasePath);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('Failed to bind ephemeral port');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('GET /api/profile returns initial HUST student profile', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/profile`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as { profile: StudentProfile };
    assert.equal(data.profile.id, 'me');
    assert.ok(data.profile.hustEmail.endsWith('@sis.hust.edu.vn'));
    assert.ok(Array.isArray(data.profile.courses));
    assert.equal(data.profile.interests.length, 3);
  });
});

test('PUT /api/profile updates academic info and interests and validates HUST email', async () => {
  await withServer(async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Nguyễn Việt Hoàng',
        hustEmail: 'hoang@gmail.com',
      }),
    });
    assert.equal(badRes.status, 400);

    const updateRes = await fetch(`${baseUrl}/api/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Nguyễn Việt Hoàng',
        hustEmail: 'hoang.nv235001@sis.hust.edu.vn',
        year: 'K68 (Năm 3)',
        faculty: 'Trường Công nghệ Thông tin & Truyền thông (SoICT)',
        courses: ['IT4409 - Công nghệ Web', 'ITSS2 - Phát triển phần mềm'],
        interests: ['Lập trình', 'Âm nhạc', 'Cà phê'],
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = (await updateRes.json()) as { profile: StudentProfile };
    assert.equal(updated.profile.name, 'Nguyễn Việt Hoàng');
    assert.equal(updated.profile.year, 'K68 (Năm 3)');
    assert.deepEqual(updated.profile.courses, [
      'IT4409 - Công nghệ Web',
      'ITSS2 - Phát triển phần mềm',
    ]);
    assert.deepEqual(updated.profile.interests, ['Lập trình', 'Âm nhạc', 'Cà phê']);

    const verifyRes = await fetch(`${baseUrl}/api/profile`);
    const verified = (await verifyRes.json()) as { profile: StudentProfile };
    assert.equal(verified.profile.name, 'Nguyễn Việt Hoàng');
  });
});


test('POST /api/auth/login validates credentials and returns token', async () => {
  const tempDir = mkdtempSync(
    join(tmpdir(), 'union-auth-test-')
  );

  const databasePath = join(tempDir, 'test.db');

  try {
    // Tao tai khoan trong Database kiem thu
    const db = openDatabase(databasePath);

    try {
      db.prepare(`
        INSERT INTO users
        (email, password_hash, full_name)
        VALUES (?, ?, ?)
      `).run(
        'test@sis.hust.edu.vn',
        hashPassword('TestPassword123'),
        'Test Student'
      );
    } finally {
      db.close();
    }

    await withServer(async (baseUrl) => {
      const login = (email: string, password: string) =>
        fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

      // Test 1: Email khong hop le
      const invalidEmail = await login(
        'test@gmail.com',
        'TestPassword123'
      );
      assert.equal(invalidEmail.status, 400);

      // Test 2: Tai khoan khong ton tai
      const unknownUser = await login(
        'unknown@sis.hust.edu.vn',
        'TestPassword123'
      );
      assert.equal(unknownUser.status, 401);

      // Test 3: Sai mat khau
      const wrongPassword = await login(
        'test@sis.hust.edu.vn',
        'WrongPassword'
      );
      assert.equal(wrongPassword.status, 401);

      // Test 4: Mat khau rong
      const emptyPassword = await login(
        'test@sis.hust.edu.vn',
        ''
      );
      assert.equal(emptyPassword.status, 400);

      // Test 5: Dang nhap thanh cong
      const success = await login(
        'test@sis.hust.edu.vn',
        'TestPassword123'
      );
      assert.equal(success.status, 200);

      const data = await success.json();

      assert.equal(data.authenticated, true);
      assert.equal(data.profile.name, 'Test Student');
      assert.equal(
        data.profile.hustEmail,
        'test@sis.hust.edu.vn'
      );

      // Test 6: Kiem tra token
      assert.equal(typeof data.token, 'string');
      assert.match(data.token, /^[a-f0-9]{64}$/);

      // Test 7: Khong tra ve mat khau da bam
      assert.equal(
        'password_hash' in data.profile,
        false
      );

    }, databasePath);

  } finally {
    rmSync(tempDir, {
      recursive: true,
      force: true
    });
  }
});
