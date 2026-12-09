import express, { Request, Response } from 'express';
import { INITIAL_ME, HUST_UNIVERSITY_NAME } from '../src/data/mockData';
import { StudentProfile } from '../src/types/union';
import { isValidHustEmail } from '../src/utils/unionLogic';

export function createProfileApiApp(initialProfile: StudentProfile = INITIAL_ME) {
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

  // POST /api/auth/login - Xác thực đăng nhập sinh viên HUST
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = (req.body ?? {}) as {
      email?: string;
      password?: string;
    };

    if (!email || !isValidHustEmail(email)) {
      res.status(400).json({
        error: 'Vui lòng nhập email sinh viên HUST hợp lệ (@sis.hust.edu.vn).',
      });
      return;
    }
    if (!password || password.trim().length < 4) {
      res.status(400).json({
        error: 'Mật khẩu cần có ít nhất 4 ký tự.',
      });
      return;
    }

    currentProfile = {
      ...currentProfile,
      hustEmail: email.trim(),
    };

    res.json({
      authenticated: true,
      profile: currentProfile,
    });
  });

  return app;
}
