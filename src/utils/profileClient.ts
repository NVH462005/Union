import { StudentProfile } from '../types/union';

export async function fetchProfileApi(): Promise<StudentProfile | null> {
  try {
    const res = await fetch('/api/profile');
    if (!res.ok) return null;
    const data = (await res.json()) as { profile?: StudentProfile };
    return data.profile ?? null;
  } catch {
    return null;
  }
}

export async function updateProfileApi(
  profile: StudentProfile
): Promise<{ profile: StudentProfile; error?: string }> {
  try {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    const data = (await res.json()) as {
      profile?: StudentProfile;
      error?: string;
    };
    if (!res.ok || !data.profile) {
      return {
        profile,
        error: data.error || 'Không thể lưu hồ sơ lên máy chủ.',
      };
    }
    return { profile: data.profile };
  } catch {
    return { profile };
  }
}


export async function loginHustApi(
    email: string,
    password: string
): Promise<{
    ok: boolean;
    profile?: StudentProfile;
    error?: string;
}> {
    try {
        sessionStorage.removeItem('union_token');

        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = (await res.json()) as {
            authenticated?: boolean;
            token?: string;
            profile?: StudentProfile;
            error?: string;
        };

        if (
            !res.ok ||
            !data.authenticated ||
            !data.token ||
            !data.profile
        ) {
            return {
                ok: false,
                error: data.error || 'Đăng nhập thất bại.'
            };
        }

        sessionStorage.setItem(
            'union_token',
            data.token
        );

        return {
            ok: true,
            profile: data.profile
        };

    } catch {
        return {
            ok: false,
            error: 'Không thể kết nối đến máy chủ.'
        };
    }
}
  
