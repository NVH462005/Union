import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createProfileApiApp } from './profileApi';
import { StudentProfile } from '../src/types/union';

async function withServer(
  fn: (baseUrl: string) => Promise<void>
): Promise<void> {
  const app = createProfileApiApp();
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

test('POST /api/auth/login validates HUST email and password', async () => {
  await withServer(async (baseUrl) => {
    const failRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@gmail.com', password: 'secret' }),
    });
    assert.equal(failRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'hoang.nv235001@sis.hust.edu.vn',
        password: 'password123',
      }),
    });
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as { authenticated: boolean };
    assert.equal(body.authenticated, true);
  });
});
