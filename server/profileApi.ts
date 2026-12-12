import express, { Request, Response } from 'express';
import { INITIAL_ME, HUST_UNIVERSITY_NAME } from '../src/data/mockData';
import { StudentProfile } from '../src/types/union';
import { isValidHustEmail } from '../src/utils/unionLogic';
import { openDatabase } from './database/db.mjs';
import { verifyPassword } from './auth/password.mjs';
import { createToken } from './auth/token.mjs';

export function createProfileApiApp(
    initialProfile: StudentProfile = INITIAL_ME,
    databasePath?: string
) {
  const app = express();
  app.use(express.json());

  let currentProfile: StudentProfile = {
    ...initialProfile,
    courses: [...initialProfile.courses],
    interests: [...initialProfile.interests],
    purposes: [...initialProfile.purposes],
  };

  // GET /api/profile - Lấy thông tin hồ sơ sinh viên HUST hiện tại
  app.get('/api/profile', (_req: Request, res: Response) => {
    res.json({ profile: currentProfile });
  });

  // PUT /api/profile - Cập nhật thông tin học tập & sở thích hồ sơ
  app.put('/api/profile', (req: Request, res: Response) => {
    const body = req.body as Partial<StudentProfile> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Dữ liệu hồ sơ không hợp lệ.' });
      return;
    }

    const nextEmail =
      typeof body.hustEmail === 'string'
        ? body.hustEmail.trim()
        : currentProfile.hustEmail;
    if (!isValidHustEmail(nextEmail)) {
      res.status(400).json({
        error: 'Email phải thuộc tên miền sinh viên HUST (@sis.hust.edu.vn).',
      });
      return;
    }

    const nextName =
      typeof body.name === 'string' ? body.name.trim() : currentProfile.name;
    if (!nextName) {
      res.status(400).json({ error: 'Họ tên không được để trống.' });
      return;
    }

    const nextInterests = Array.isArray(body.interests)
      ? body.interests
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
      : currentProfile.interests;

    const nextCourses = Array.isArray(body.courses)
      ? body.courses
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
      : currentProfile.courses;

    const nextPurposes = Array.isArray(body.purposes)
      ? body.purposes
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
      : currentProfile.purposes;

    currentProfile = {
      ...currentProfile,
      name: nextName,
      hustEmail: nextEmail,
      university: HUST_UNIVERSITY_NAME,
      faculty:
        typeof body.faculty === 'string' && body.faculty.trim()
          ? body.faculty.trim()
          : currentProfile.faculty,
      year:
        typeof body.year === 'string' && body.year.trim()
          ? body.year.trim()
          : currentProfile.year,
      courses: nextCourses,
      bio:
        typeof body.bio === 'string' ? body.bio.trim() : currentProfile.bio,
      interests: nextInterests,
      purposes: nextPurposes.length > 0 ? nextPurposes : currentProfile.purposes,
    };

    res.json({ profile: currentProfile });
  });

  
// POST /api/auth/login
app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};

    // 1. Kiem tra email HUST
    if (
        typeof email !== 'string' ||
        !/^[a-zA-Z0-9._%+-]+@sis\.hust\.edu\.vn$/i.test(email.trim())
    ) {
        return res.status(400).json({
            authenticated: false,
            error: 'Email sinh viên HUST không hợp lệ.'
        });
    }

    // 2. Kiem tra mat khau
    if (
        typeof password !== 'string' ||
        password.length < 4 ||
        password.length > 128
    ) {
        return res.status(400).json({
            authenticated: false,
            error: 'Mật khẩu không hợp lệ.'
        });
    }

    try {
        const db = openDatabase(databasePath);

        try {
            // 3. Tim tai khoan trong Database
            const user = db.prepare(`
                SELECT *
                FROM users
                WHERE email = ?
            `).get(email.trim());

            // 4. Xac thuc mat khau
            if (
                !user ||
                !verifyPassword(
                    password,
                    String(user.password_hash)
                )
            ) {
                return res.status(401).json({
                    authenticated: false,
                    error: 'Email hoặc mật khẩu không chính xác.'
                });
            }

            // 5. Tao token dang nhap
            const token = createToken(db, user.id);

            // 6. Chuyen du lieu sang cau truc frontend
            const profile = {
                id: String(user.id),
                name: String(user.full_name),
                hustEmail: String(user.email),
                year: String(user.academic_year ?? ''),
                university: HUST_UNIVERSITY_NAME,
                faculty: String(user.faculty ?? ''),
                courses: JSON.parse(String(user.courses)),
                interests: JSON.parse(String(user.interest_tags)),
                avatar: String(user.avatar || INITIAL_ME.avatar),
                bio: String(user.bio ?? ''),
                purposes: JSON.parse(String(user.purposes ?? '[]')),
                matchReason: 'Hồ sơ sinh viên HUST'
            };

            // 7. Tra ket qua cho frontend
            return res.status(200).json({
                authenticated: true,
                token: token,
                profile: profile
            });

        } finally {
            db.close();
        }

    } catch (error) {
        return res.status(500).json({
            authenticated: false,
            error: 'Lỗi máy chủ khi đăng nhập.'
        });
    }
});


  return app;
}
