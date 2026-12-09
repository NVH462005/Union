import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  Plus,
  Save,
  User,
  X,
} from 'lucide-react';
import {
  ALL_INTEREST_TAGS,
  ASSETS,
  CONNECTION_PURPOSES,
  HUST_COHORTS,
  HUST_COURSES,
  HUST_SCHOOLS,
  HUST_UNIVERSITY_NAME,
} from '../../data/mockData';
import { StudentProfile } from '../../types/union';
import {
  isValidHustEmail,
  parseCourseList,
  toggleInterestSelection,
} from '../../utils/unionLogic';
import { SafeImage } from './SafeImage';

interface WelcomeScreenProps {
  initialProfile: StudentProfile;
  onLoginSuccess: (email: string, password: string) => Promise<string | null>;
  onSaveProfile: (updated: StudentProfile) => Promise<string | null>;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialProfile,
  onLoginSuccess,
  onSaveProfile,
}) => {
  const [hustEmail, setHustEmail] = useState(initialProfile.hustEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState(initialProfile.name);
  const [faculty, setFaculty] = useState(initialProfile.faculty);
  const [cohort, setCohort] = useState(initialProfile.year);
  const [coursesInput, setCoursesInput] = useState(
    initialProfile.courses.join(', ')
  );
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialProfile.interests.slice(0, 3)
  );

  const [authError, setAuthError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailValid = isValidHustEmail(hustEmail);
  const showEmailError = hustEmail.trim().length > 0 && !emailValid;
  const parsedCourses = parseCourseList(coursesInput);

  const handleLoginClick = async () => {
    setAuthError(null);
    setProfileError(null);
    if (!emailValid) {
      setAuthError('Vui lòng nhập email sinh viên HUST hợp lệ (@sis.hust.edu.vn).');
      return;
    }
    if (password.trim().length < 4) {
      setAuthError('Vui lòng nhập mật khẩu (tối thiểu 4 ký tự).');
      return;
    }
    setIsSubmitting(true);
    const err = await onLoginSuccess(hustEmail.trim(), password);
    setIsSubmitting(false);
    if (err) {
      setAuthError(err);
    }
  };

  const handleSaveProfileClick = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setProfileError(null);

    if (!emailValid) {
      setProfileError('Vui lòng nhập email sinh viên @sis.hust.edu.vn hợp lệ.');
      return;
    }
    if (!fullName.trim()) {
      setProfileError('Vui lòng nhập Họ tên sinh viên.');
      return;
    }
    if (!cohort.trim()) {
      setProfileError('Vui lòng chọn hoặc nhập Khóa học.');
      return;
    }
    if (parsedCourses.length === 0) {
      setProfileError('Vui lòng nhập ít nhất 1 môn học đang học.');
      return;
    }
    if (selectedInterests.length === 0) {
      setProfileError('Vui lòng chọn ít nhất 1 thẻ sở thích (tối đa 3 thẻ).');
      return;
    }

    setIsSubmitting(true);
    const err = await onSaveProfile({
      ...initialProfile,
      name: fullName.trim(),
      hustEmail: hustEmail.trim(),
      university: HUST_UNIVERSITY_NAME,
      faculty,
      year: cohort.trim(),
      courses: parsedCourses,
      interests: selectedInterests.slice(0, 3),
    });
    setIsSubmitting(false);
    if (err) {
      setProfileError(err);
    }
  };

  const toggleSuggestedCourse = (course: string) => {
    const current = parseCourseList(coursesInput);
    const exists = current.includes(course);
    const next = exists
      ? current.filter((c) => c !== course)
      : [...current, course];
    setCoursesInput(next.join(', '));
  };

  return (
    <div className="min-h-dvh bg-[#F8F9FC] text-[#20243A] flex flex-col justify-center">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Web Brand Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6C63FF] text-white font-display font-extrabold text-lg flex items-center justify-center shadow-xs">
              U
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight text-[#20243A] whitespace-nowrap">
              UNION HUST
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#6C63FF] flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Nền tảng kết nối sinh viên Đại học Bách khoa Hà Nội</span>
          </p>
        </div>

        {/* Screen Title (Task 3) */}
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#20243A]">
            Đăng nhập / Thiết lập hồ sơ HUST
          </h1>
          <p className="mt-1.5 text-sm text-[#747B91]">
            Xác thực tài khoản sinh viên @sis.hust.edu.vn và cập nhật thông tin học tập để bắt đầu kết nối.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Auth Form + Illustration */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl border border-[#E8EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#20243A]">
                  1. Đăng nhập tài khoản HUST
                </h2>
                <span
                  className={`text-xs font-medium ${
                    showEmailError
                      ? 'text-[#D93855]'
                      : emailValid
                        ? 'text-[#168A65]'
                        : 'text-[#747B91]'
                  }`}
                >
                  {showEmailError
                    ? 'Email không thuộc HUST'
                    : emailValid
                      ? 'Email hợp lệ'
                      : '@sis.hust.edu.vn'}
                </span>
              </div>

              <div>
                <label
                  htmlFor="hust-email-input"
                  className="block text-xs font-semibold text-[#747B91] mb-1.5"
                >
                  Email sinh viên (@sis.hust.edu.vn)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#747B91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hust-email-input"
                    type="email"
                    value={hustEmail}
                    onChange={(e) => setHustEmail(e.target.value)}
                    placeholder="ten.mssv@sis.hust.edu.vn"
                    className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F8F9FC] border text-sm font-medium text-[#20243A] focus:outline-none ${
                      showEmailError
                        ? 'border-[#FF6B81] focus:border-[#FF6B81]'
                        : 'border-[#E8EAF1] focus:border-[#6C63FF]'
                    }`}
                  />
                </div>
                {showEmailError && (
                  <p className="mt-1 text-xs font-medium text-[#D93855]">
                    Chỉ chấp nhận email sinh viên HUST (@sis.hust.edu.vn).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="hust-password-input"
                  className="block text-xs font-semibold text-[#747B91] mb-1.5"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#747B91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hust-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu tài khoản HUST"
                    className="w-full min-h-[44px] pl-10 pr-11 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-sm font-medium text-[#20243A] focus:outline-none focus:border-[#6C63FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[#747B91] hover:text-[#20243A]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="text-xs font-medium text-[#D93855] bg-[#FF6B81]/10 px-3 py-2 rounded-xl">
                  {authError}
                </p>
              )}

              <button
                type="button"
                onClick={handleLoginClick}
                disabled={isSubmitting}
                className="w-full min-h-[46px] px-5 rounded-2xl bg-[#20243A] text-white text-sm font-semibold hover:bg-[#2F3554] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập</span>
              </button>
            </div>

            <div className="hidden lg:block rounded-3xl overflow-hidden bg-white border border-[#E8EAF1] shadow-xs">
              <SafeImage
                src={ASSETS.welcomeIllustration}
                alt="Sinh viên HUST kết nối bạn bè qua sở thích chung"
                className="w-full h-48 object-cover"
              />
            </div>
          </div>

          {/* Right Column: Academic Profile Setup Form */}
          <form
            onSubmit={handleSaveProfileClick}
            className="lg:col-span-7 bg-white rounded-3xl border border-[#E8EAF1] p-5 sm:p-7 shadow-xs space-y-4"
          >
            <div>
              <h2 className="font-display text-base font-bold text-[#20243A]">
                2. Bổ sung thông tin học tập &amp; sở thích
              </h2>
              <p className="text-xs text-[#747B91] mt-0.5">
                Thông tin giúp gợi ý bạn cùng Khoa/Viện, cùng môn học và sở thích tại HUST.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="setup-fullname"
                  className="block text-xs font-semibold text-[#747B91] mb-1.5"
                >
                  Họ tên
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#747B91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-sm font-medium text-[#20243A] focus:outline-none focus:border-[#6C63FF]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="setup-cohort"
                  className="block text-xs font-semibold text-[#747B91] mb-1.5"
                >
                  Khóa
                </label>
                <select
                  id="setup-cohort"
                  value={cohort}
                  onChange={(e) => setCohort(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-sm font-medium text-[#20243A] focus:outline-none focus:border-[#6C63FF]"
                >
                  {HUST_COHORTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  {!HUST_COHORTS.includes(cohort) && cohort && (
                    <option value={cohort}>{cohort}</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="hust-faculty-select"
                className="block text-xs font-semibold text-[#747B91] mb-1.5"
              >
                Khoa / Viện
              </label>
              <select
                id="hust-faculty-select"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-sm font-medium text-[#20243A] focus:outline-none focus:border-[#6C63FF]"
              >
                {HUST_SCHOOLS.map((school) => (
                  <option key={school} value={school}>
                    {school}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="setup-courses"
                className="block text-xs font-semibold text-[#747B91] mb-1.5"
              >
                Môn học đang học (phân tách bằng dấu phẩy)
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-[#747B91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="setup-courses"
                  type="text"
                  value={coursesInput}
                  onChange={(e) => setCoursesInput(e.target.value)}
                  placeholder="Ví dụ: IT4409 - Công nghệ Web, ITSS2"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-sm font-medium text-[#20243A] focus:outline-none focus:border-[#6C63FF]"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {HUST_COURSES.slice(0, 5).map((course) => {
                  const active = parsedCourses.includes(course);
                  return (
                    <button
                      key={course}
                      type="button"
                      onClick={() => toggleSuggestedCourse(course)}
                      className={`min-h-[32px] px-2.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#6C63FF]/10 text-[#6C63FF] border-[#6C63FF]/40'
                          : 'bg-[#F8F9FC] text-[#747B91] border-[#E8EAF1] hover:text-[#20243A]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {course}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#747B91]">
                  Sở thích nổi bật (tối đa 3 thẻ)
                </span>
                <span className="text-xs font-semibold text-[#6C63FF] tabular-nums">
                  {selectedInterests.length}/3 thẻ
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_INTEREST_TAGS.map((tag) => {
                  const selected = selectedInterests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSelectedInterests((prev) =>
                          toggleInterestSelection(prev, tag, 3)
                        )
                      }
                      aria-pressed={selected}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border transition-colors flex items-center gap-1 ${
                        selected
                          ? 'bg-[#6C63FF] text-white border-[#6C63FF]'
                          : 'bg-[#F8F9FC] text-[#20243A] border-[#E8EAF1] hover:border-[#6C63FF]/40'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {profileError && (
              <p className="text-xs font-medium text-[#D93855] bg-[#FF6B81]/10 px-3 py-2 rounded-xl">
                {profileError}
              </p>
            )}

            <div className="pt-3 border-t border-[#E8EAF1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-[#747B91]">
                Phạm vi truy cập · Chỉ dành cho sinh viên HUST
              </span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[48px] px-6 rounded-2xl bg-[#6C63FF] text-white font-semibold text-sm hover:bg-[#5B52EE] shadow-sm transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>Lưu hồ sơ</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

interface MyProfileScreenProps {
  profile: StudentProfile;
  isLoading?: boolean;
  onUpdateProfile: (updated: StudentProfile) => Promise<string | null>;
}

export const MyProfileScreen: React.FC<MyProfileScreenProps> = ({
  profile,
  isLoading = false,
  onUpdateProfile,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.hustEmail);
  const [draftYear, setDraftYear] = useState(profile.year);
  const [draftFaculty, setDraftFaculty] = useState(profile.faculty);
  const [draftCourses, setDraftCourses] = useState<string[]>(profile.courses);
  const [newCourseInput, setNewCourseInput] = useState('');
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [draftInterests, setDraftInterests] = useState<string[]>(
    profile.interests.slice(0, 3)
  );
  const [draftPurposes, setDraftPurposes] = useState<string[]>(profile.purposes);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const openEditor = () => {
    setDraftName(profile.name);
    setDraftEmail(profile.hustEmail);
    setDraftYear(profile.year);
    setDraftFaculty(profile.faculty);
    setDraftCourses(profile.courses);
    setNewCourseInput('');
    setDraftBio(profile.bio);
    setDraftInterests(profile.interests.slice(0, 3));
    setDraftPurposes(profile.purposes);
    setSaveError(null);
    setIsEditing(true);
  };

  const togglePurpose = (purpose: string) => {
    setDraftPurposes((prev) =>
      prev.includes(purpose) ? prev.filter((p) => p !== purpose) : [...prev, purpose]
    );
  };

  const handleToggleCourse = (course: string) => {
    setDraftCourses((prev) =>
      prev.includes(course) ? prev.filter((c) => c !== course) : [...prev, course]
    );
  };

  const handleAddCustomCourse = () => {
    const trimmed = newCourseInput.trim();
    if (!trimmed) return;
    if (!draftCourses.includes(trimmed)) {
      setDraftCourses((prev) => [...prev, trimmed]);
    }
    setNewCourseInput('');
  };

  const draftEmailValid = isValidHustEmail(draftEmail);
  const displayedInterests = profile.interests.slice(0, 3);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftEmailValid || draftInterests.length === 0) {
      return;
    }
    setIsSaving(true);
    setSaveError(null);
    const err = await onUpdateProfile({
      ...profile,
      name: draftName.trim(),
      hustEmail: draftEmail.trim(),
      year: draftYear.trim() || profile.year,
      university: HUST_UNIVERSITY_NAME,
      faculty: draftFaculty,
      courses: draftCourses,
      bio: draftBio.trim() || profile.bio,
      interests: draftInterests.slice(0, 3),
      purposes: draftPurposes.length > 0 ? draftPurposes : profile.purposes,
    });
    setIsSaving(false);
    if (err) {
      setSaveError(err);
      return;
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#20243A]">
            Hồ sơ sinh viên HUST
          </h1>
          <p className="text-xs sm:text-sm text-[#747B91] mt-0.5">
            Đại học Bách khoa Hà Nội · {profile.hustEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={openEditor}
          className="min-h-[44px] px-4 rounded-2xl bg-white border border-[#E8EAF1] text-sm font-semibold text-[#6C63FF] hover:border-[#6C63FF] flex items-center gap-2 transition-colors shrink-0 whitespace-nowrap"
        >
          <Edit3 className="w-4 h-4" />
          <span>Chỉnh sửa</span>
        </button>
      </div>

      {isLoading && (
        <div className="rounded-2xl bg-white border border-[#E8EAF1] px-4 py-2.5 text-xs text-[#747B91]">
          Đang đồng bộ hồ sơ từ máy chủ...
        </div>
      )}

      {/* 2-Column HUST Student Profile Card (Task 4) */}
      <div className="bg-white rounded-3xl border border-[#E8EAF1] shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr]">
        <div className="relative h-72 md:h-full min-h-[300px] bg-[#EEF0F7]">
          <SafeImage
            src={profile.avatar}
            alt={`Ảnh đại diện của ${profile.name}`}
            className="w-full h-full object-cover"
            fallbackLabel={profile.name}
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 text-white">
            <h2 className="font-display text-2xl font-bold leading-tight">
              {profile.name}
            </h2>
            <p className="mt-1 text-xs text-white/90">Khóa: {profile.year}</p>
            <p className="text-xs text-white/85 mt-0.5">{profile.university}</p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-semibold text-[#747B91]">
                Khoa / Viện
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#20243A]">
                {profile.faculty}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[#747B91]">Khóa</h3>
              <p className="mt-1 text-sm font-semibold text-[#20243A]">
                {profile.year}
              </p>
            </div>
          </div>

          <div className="border-t border-[#E8EAF1] pt-4">
            <h3 className="text-xs font-semibold text-[#747B91]">
              Môn học đang học ({profile.courses.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.courses.length > 0 ? (
                profile.courses.map((course) => (
                  <span
                    key={course}
                    className="px-3 py-1.5 rounded-lg bg-[#23B88A]/10 text-[#168A65] text-xs font-semibold"
                  >
                    {course}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#747B91]">
                  Chưa cập nhật môn học
                </span>
              )}
            </div>
          </div>

          <div className="border-t border-[#E8EAF1] pt-4">
            <h3 className="text-xs font-semibold text-[#747B91]">
              3 thẻ sở thích ({displayedInterests.length}/3)
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {displayedInterests.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-lg bg-[#6C63FF]/10 text-[#6C63FF] text-xs font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E8EAF1] pt-4">
            <h3 className="text-xs font-semibold text-[#747B91]">
              Giới thiệu ngắn
            </h3>
            <p className="mt-1.5 text-sm text-[#20243A] leading-relaxed">
              {profile.bio}
            </p>
          </div>

          <div className="border-t border-[#E8EAF1] pt-4">
            <h3 className="text-xs font-semibold text-[#747B91]">
              Mục đích kết bạn tại Bách khoa
            </h3>
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {profile.purposes.map((purpose) => (
                <li
                  key={purpose}
                  className="text-sm text-[#20243A] flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-[#23B88A] shrink-0" />
                  <span>{purpose}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chỉnh sửa hồ sơ cá nhân"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end md:items-center md:justify-center md:p-4"
        >
          <form
            onSubmit={handleSave}
            className="w-full md:max-w-xl max-h-[90dvh] bg-white rounded-t-3xl md:rounded-3xl flex flex-col overflow-hidden shadow-xl"
          >
            <div className="md:hidden w-10 h-1.5 bg-[#E8EAF1] rounded-full mx-auto mt-3" />
            <div className="px-5 py-3.5 border-b border-[#E8EAF1] flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#20243A]">
                Chỉnh sửa hồ sơ sinh viên HUST
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                aria-label="Đóng chỉnh sửa hồ sơ"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#747B91] hover:bg-[#F8F9FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#747B91] mb-1">
                    Họ tên
                  </label>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8EAF1] text-sm focus:outline-none focus:border-[#6C63FF]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#747B91] mb-1">
                    Khóa
                  </label>
                  <select
                    value={draftYear}
                    onChange={(e) => setDraftYear(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8EAF1] text-sm bg-white focus:outline-none focus:border-[#6C63FF]"
                  >
                    {HUST_COHORTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    {!HUST_COHORTS.includes(draftYear) && draftYear && (
                      <option value={draftYear}>{draftYear}</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#747B91] mb-1">
                    Email sinh viên HUST
                  </label>
                  <input
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl border text-sm focus:outline-none ${
                      draftEmailValid
                        ? 'border-[#E8EAF1] focus:border-[#6C63FF]'
                        : 'border-[#FF6B81] focus:border-[#FF6B81]'
                    }`}
                    required
                  />
                  {!draftEmailValid && (
                    <p className="mt-1 text-xs text-[#D93855]">
                      Phải là email @sis.hust.edu.vn hoặc @hust.edu.vn
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#747B91] mb-1">
                    Khoa / Viện trực thuộc HUST
                  </label>
                  <select
                    value={draftFaculty}
                    onChange={(e) => setDraftFaculty(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8EAF1] text-sm bg-white focus:outline-none focus:border-[#6C63FF]"
                  >
                    {HUST_SCHOOLS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Môn học đang học */}
              <div>
                <span className="block text-xs font-semibold text-[#747B91] mb-1.5">
                  Môn học đang học ({draftCourses.length})
                </span>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {Array.from(new Set([...HUST_COURSES, ...draftCourses])).map(
                    (course) => {
                      const active = draftCourses.includes(course);
                      return (
                        <button
                          key={course}
                          type="button"
                          onClick={() => handleToggleCourse(course)}
                          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#23B88A]/15 text-[#168A65] border-[#23B88A]/50 font-semibold'
                              : 'bg-[#F8F9FC] text-[#747B91] border-[#E8EAF1]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {course}
                        </button>
                      );
                    }
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCourseInput}
                    onChange={(e) => setNewCourseInput(e.target.value)}
                    placeholder="Thêm môn học khác (ví dụ: IT3080)..."
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#E8EAF1] text-xs focus:outline-none focus:border-[#6C63FF]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomCourse}
                    className="min-h-[40px] px-3 rounded-xl bg-[#F8F9FC] border border-[#E8EAF1] text-xs font-semibold text-[#20243A] hover:border-[#6C63FF] flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#747B91] mb-1">
                  Giới thiệu ngắn
                </label>
                <textarea
                  rows={2}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E8EAF1] text-sm focus:outline-none focus:border-[#6C63FF]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#747B91]">
                    3 thẻ sở thích (tối đa 3 · đã chọn {draftInterests.length}/3)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_INTEREST_TAGS.map((tag) => {
                    const active = draftInterests.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setDraftInterests((prev) =>
                            toggleInterestSelection(prev, tag, 3)
                          )
                        }
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#6C63FF] text-white border-[#6C63FF]'
                            : 'bg-[#F8F9FC] text-[#20243A] border-[#E8EAF1]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#747B91] mb-2">
                  Mục đích kết nối
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CONNECTION_PURPOSES.map((purpose) => {
                    const active = draftPurposes.includes(purpose);
                    return (
                      <button
                        key={purpose}
                        type="button"
                        onClick={() => togglePurpose(purpose)}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border ${
                          active
                            ? 'bg-[#23B88A]/12 text-[#168A65] border-[#23B88A]/40'
                            : 'bg-[#F8F9FC] text-[#747B91] border-[#E8EAF1]'
                        }`}
                      >
                        {purpose}
                      </button>
                    );
                  })}
                </div>
              </div>

              {saveError && (
                <p className="text-xs font-medium text-[#D93855] bg-[#FF6B81]/10 px-3 py-2 rounded-xl">
                  {saveError}
                </p>
              )}
            </div>

            <div className="p-4 border-t border-[#E8EAF1] bg-white">
              <button
                type="submit"
                disabled={
                  isSaving ||
                  !draftName.trim() ||
                  draftInterests.length === 0 ||
                  !draftEmailValid
                }
                className="w-full min-h-[48px] rounded-2xl bg-[#6C63FF] text-white font-semibold text-sm hover:bg-[#5B52EE] disabled:bg-[#E8EAF1] disabled:text-[#747B91]"
              >
                {isSaving
                  ? 'Đang lưu...'
                  : !draftEmailValid
                    ? 'Cần email sinh viên HUST hợp lệ'
                    : draftInterests.length === 0
                      ? 'Chọn ít nhất 1 sở thích (tối đa 3)'
                      : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
