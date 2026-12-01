import { AuthShell } from '@/layouts/AuthLayout/AuthShell';
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useItemCatalog } from '@/features/posts/hooks';
import {
  checkPasswordCriteria,
  isEduEmail,
  isValidEmail,
} from '@/utils/validators';
import { useRegister } from '../hooks/useRegister';
import { RegisterPageProps } from '../types';
import { GoogleEntry } from '../components/GoogleEntry';

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigateLogin,
  onBackToHome,
  onRegisterSuccess,
}) => {
  const navigate = useNavigate();
  const { data: catalog, isError: catalogError } = useItemCatalog();
  const registerMutation = useRegister();

  // 1. Form state
  const [fullName, setFullName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [universityId, setUniversityId] = useState(0);
  const [campusId, setCampusId] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  // 2. UI interaction state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [googleBusy, setGoogleBusy] = useState(false);
  const isLoading = registerMutation.isPending || googleBusy;

  // 3. Derived validations & live checks
  const isNameValid = useMemo(() => fullName.trim().length >= 2, [fullName]);
  const isStudentCodeValid = useMemo(
    () => studentCode.trim().length >= 4,
    [studentCode]
  );
  const isEdu = useMemo(() => isEduEmail(email), [email]);
  const isEmailValidFormat = useMemo(() => isValidEmail(email), [email]);

  const passwordCriteria = useMemo(
    () => checkPasswordCriteria(password),
    [password]
  );

  const isPasswordMatch = useMemo(() => {
    if (!confirmPassword) return false;
    return password === confirmPassword;
  }, [password, confirmPassword]);

  const isConfirmPasswordInvalid = useMemo(() => {
    return Boolean(confirmPassword && password !== confirmPassword);
  }, [password, confirmPassword]);

  // Form can submit when required fields are valid and terms are agreed
  const canSubmit = useMemo(() => {
    return (
      universityId > 0 &&
      campusId > 0 &&
      isNameValid &&
      isStudentCodeValid &&
      isEmailValidFormat &&
      passwordCriteria.isValid &&
      isPasswordMatch &&
      agreedTerms &&
      !isLoading
    );
  }, [
    universityId,
    campusId,
    isNameValid,
    isStudentCodeValid,
    isEmailValidFormat,
    passwordCriteria.isValid,
    isPasswordMatch,
    agreedTerms,
    isLoading,
  ]);

  // Handlers
  const handleReturnHome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigate(ROUTES.HOME);
    }
  };

  const handleGoToLogin = () => {
    if (onNavigateLogin) {
      onNavigateLogin();
    } else {
      navigate(ROUTES.AUTH.LOGIN);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!universityId || !campusId) {
      setFormError('Vui lòng chọn trường và cơ sở.');
      return;
    }
    if (!isNameValid) {
      setFormError('Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).');
      return;
    }

    if (!isStudentCodeValid) {
      setFormError(
        'Vui lòng nhập Mã số sinh viên (MSSV) hợp lệ (tối thiểu 4 ký tự).'
      );
      return;
    }

    if (!isEmailValidFormat) {
      setFormError('Địa chỉ email không đúng định dạng.');
      return;
    }

    if (!passwordCriteria.isValid) {
      setFormError('Mật khẩu chưa đáp ứng đủ 3 tiêu chuẩn bảo mật.');
      return;
    }

    if (!isPasswordMatch) {
      setFormError('Mật khẩu nhập lại không trùng khớp.');
      return;
    }

    if (!agreedTerms) {
      setFormError(
        'Vui lòng đồng ý với Quy chế hoạt động & Điều khoản bảo mật.'
      );
      return;
    }

    registerMutation.mutate(
      {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        studentCode: studentCode.trim(),
        universityId,
        campusId,
      },
      {
        onSuccess: () => {
          if (onRegisterSuccess) {
            onRegisterSuccess({
              name: fullName.trim(),
              email: email.trim().toLowerCase(),
              isEdu,
            });
          }

          // Chuyển hướng sang trang xác thực OTP kèm thông tin
          navigate(ROUTES.AUTH.VERIFY_OTP, {
            state: {
              email: email.trim().toLowerCase(),
              fullName: fullName.trim(),
            },
          });
        },
        onError: (err) => {
          setFormError(
            err.message || 'Không thể đăng ký tài khoản. Vui lòng kiểm tra lại!'
          );
        },
      }
    );
  };

  return (
    <AuthShell>
      {/* 1. Nút quay lại (Top Return) */}
      <button
        type="button"
        onClick={handleReturnHome}
        className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#756A63] hover:text-[#2D241E] transition-colors w-fit cursor-pointer group"
      >
        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        <span>Về trang chủ</span>
      </button>

      {/* 2. Tiêu đề Form (Form Header) */}
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">
          Đăng ký tài khoản
        </h1>
        <p className="text-xs sm:text-sm text-[#756A63] mt-1 font-['Plus_Jakarta_Sans'] leading-normal">
          Tạo tài khoản UniPass để bắt đầu đăng tin, đổi đồ và nhận tặng 0đ cùng
          cộng đồng sinh viên.
        </p>
      </div>

      {/* Banner báo lỗi tổng thể nếu có */}
      <GoogleEntry signup disabled={registerMutation.isPending} onBusyChange={setGoogleBusy}
        onComplete={session => navigate(session.user?.role === 'ADMIN' ? ROUTES.ADMIN.DASHBOARD : ROUTES.HOME)} />

      {formError && (
        <div className="p-2.5 rounded-[12px] bg-red-50 border border-red-200 text-red-600 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Form trường nhập liệu */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {/* 3.1. Họ và tên * */}
        <div>
          <label
            htmlFor="register-fullname"
            className="block text-[12px] font-bold text-[#2D241E] mb-1 font-['Plus_Jakarta_Sans']"
          >
            Họ và tên *
          </label>
          <div className="relative">
            <input
              id="register-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Huy Bình"
              disabled={isLoading}
              className="w-full h-[46px] rounded-[12px] border border-[#E6DACD] text-[14px] text-[#2D241E] placeholder:text-[#9E928A] px-3.5 pr-10 focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] bg-white disabled:bg-gray-50"
            />
            {isNameValid && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1E824C] pointer-events-none">
                <Check className="w-4 h-4" />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <label className="text-sm font-bold">
            Trường học *
            <select
              aria-label="Trường học"
              required
              className="w-full mt-2 p-3 border rounded-xl"
              value={universityId || ''}
              onChange={(e) => {
                setUniversityId(Number(e.target.value));
                setCampusId(0);
              }}
            >
              <option value="">Chọn trường</option>
              {catalog?.universities?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Cơ sở *
            <select
              aria-label="Cơ sở"
              required
              className="w-full mt-2 p-3 border rounded-xl"
              value={campusId || ''}
              onChange={(e) => setCampusId(Number(e.target.value))}
            >
              <option value="">Chọn cơ sở</option>
              {catalog?.campuses
                ?.filter((c) => c.universityId === universityId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          {catalogError && (
            <p role="alert">
              Không tải được danh mục trường. Vui lòng thử lại.
            </p>
          )}
        </div>
        {/* Mã số sinh viên (MSSV) * */}
        <div>
          <label
            htmlFor="register-studentcode"
            className="block text-[12px] font-bold text-[#2D241E] mb-1 font-['Plus_Jakarta_Sans']"
          >
            Mã số sinh viên (MSSV) *
          </label>
          <div className="relative">
            <input
              id="register-studentcode"
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="Ví dụ: 21520001"
              disabled={isLoading}
              className="w-full h-[46px] rounded-[12px] border border-[#E6DACD] text-[14px] text-[#2D241E] placeholder:text-[#9E928A] px-3.5 pr-10 focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] bg-white disabled:bg-gray-50"
            />
            {isStudentCodeValid && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1E824C] pointer-events-none">
                <Check className="w-4 h-4" />
              </div>
            )}
          </div>
        </div>

        {/* 3.2. Email hoặc Email trường (.edu.vn) * */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="register-email"
              className="block text-[12px] font-bold text-[#2D241E] font-['Plus_Jakarta_Sans']"
            >
              Email hoặc Email trường (.edu.vn) *
            </label>
            {isEdu && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1E824C]/10 text-[#1E824C] text-[11px] font-bold">
                <GraduationCap className="w-3.5 h-3.5" />
                Email sinh viên
              </span>
            )}
          </div>
          <div className="relative">
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nhapmail@student.edu.vn"
              disabled={isLoading}
              className="w-full h-[46px] rounded-[12px] border border-[#E6DACD] text-[14px] text-[#2D241E] placeholder:text-[#9E928A] px-3.5 pr-10 focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] bg-white disabled:bg-gray-50"
            />
            {isEmailValidFormat && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1E824C] pointer-events-none">
                <Check className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* Dòng gợi ý hỗ trợ màu xanh lá #1E824C */}
          <div className="flex items-center gap-1.5 text-[12px] text-[#1E824C] font-medium mt-1.5 font-['Plus_Jakarta_Sans']">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Ưu tiên email trường để nhận tick xác thực SV uy tín</span>
          </div>
        </div>

        {/* 3.3. Mật khẩu * */}
        <div>
          <label
            htmlFor="register-password"
            className="block text-[12px] font-bold text-[#2D241E] mb-1 font-['Plus_Jakarta_Sans']"
          >
            Mật khẩu *
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tạo mật khẩu an toàn"
              disabled={isLoading}
              className="w-full h-[46px] rounded-[12px] border border-[#E6DACD] text-[14px] text-[#2D241E] placeholder:text-[#9E928A] px-3.5 pr-11 focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] bg-white disabled:bg-gray-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9E928A] hover:text-[#2D241E] transition-colors p-1 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Password Security Checklist Box (Giống CSS Figma) */}
          <div className="mt-2 p-2.5 rounded-[12px] bg-[#FAF6F0] border border-[#E6DACD]/70 font-['Plus_Jakarta_Sans']">
            <span className="text-[11px] font-bold text-[#756A63] uppercase tracking-wider block mb-1.5">
              ĐỘ AN TOÀN MẬT KHẨU:
            </span>
            <div className="flex flex-col gap-1 text-xs">
              {/* Tiêu chí 1: Tối thiểu 8 ký tự */}
              <div
                className={`flex items-center gap-2 transition-colors ${
                  passwordCriteria.hasMinLength
                    ? 'text-[#1E824C] font-semibold'
                    : 'text-[#756A63]'
                }`}
              >
                {passwordCriteria.hasMinLength ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#1E824C]" />
                ) : (
                  <span className="w-3.5 h-3.5 flex items-center justify-center text-[10px] text-[#9E928A]">
                    •
                  </span>
                )}
                <span>Tối thiểu 8 ký tự</span>
              </div>

              {/* Tiêu chí 2: Chứa chữ hoa và số */}
              <div
                className={`flex items-center gap-2 transition-colors ${
                  passwordCriteria.hasUpperAndNumber
                    ? 'text-[#1E824C] font-semibold'
                    : 'text-[#756A63]'
                }`}
              >
                {passwordCriteria.hasUpperAndNumber ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#1E824C]" />
                ) : (
                  <span className="w-3.5 h-3.5 flex items-center justify-center text-[10px] text-[#9E928A]">
                    •
                  </span>
                )}
                <span>Chứa chữ hoa và số</span>
              </div>

              {/* Tiêu chí 3: Chứa ký tự đặc biệt */}
              <div
                className={`flex items-center gap-2 transition-colors ${
                  passwordCriteria.hasSpecialChar
                    ? 'text-[#1E824C] font-semibold'
                    : 'text-[#756A63]'
                }`}
              >
                {passwordCriteria.hasSpecialChar ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#1E824C]" />
                ) : (
                  <span className="w-3.5 h-3.5 flex items-center justify-center text-[10px] text-[#9E928A]">
                    •
                  </span>
                )}
                <span>Chứa ký tự đặc biệt (@, #, $...)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3.4. Nhập lại mật khẩu * */}
        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-[12px] font-bold text-[#2D241E] mb-1 font-['Plus_Jakarta_Sans']"
          >
            Nhập lại mật khẩu *
          </label>
          <div className="relative">
            <input
              id="register-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Xác nhận lại mật khẩu"
              disabled={isLoading}
              className={`w-full h-[46px] rounded-[12px] border text-[14px] text-[#2D241E] placeholder:text-[#9E928A] px-3.5 pr-11 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] bg-white disabled:bg-gray-50 ${
                isConfirmPasswordInvalid
                  ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-[#E6DACD] focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9E928A] hover:text-[#2D241E] transition-colors p-1 cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {isConfirmPasswordInvalid && (
            <p className="text-red-500 text-[11px] font-medium mt-1">
              Mật khẩu nhập lại không trùng khớp.
            </p>
          )}
          {isPasswordMatch && confirmPassword && (
            <div className="flex items-center gap-1 text-[#1E824C] text-[11px] font-medium mt-1">
              <Check className="w-3.5 h-3.5" />
              <span>Mật khẩu trùng khớp</span>
            </div>
          )}
        </div>

        {/* 3.5. Checkbox Điều khoản */}
        <div className="pt-0.5">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-[#E6DACD] text-[#D35400] focus:ring-[#D35400] focus:ring-offset-0 cursor-pointer accent-[#D35400]"
            />
            <span className="text-[12px] text-[#756A63] leading-snug font-['Plus_Jakarta_Sans']">
              Tôi đồng ý với{' '}
              <span className="text-[#D35400] font-semibold hover:underline">
                Quy chế hoạt động
              </span>{' '}
              &{' '}
              <span className="text-[#D35400] font-semibold hover:underline">
                Điều khoản bảo mật
              </span>{' '}
              của UniPass
            </span>
          </label>
        </div>

        {/* 4. Nút Submit Chính (Primary CTA) */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="ui-button ui-button-primary w-full min-h-12 mt-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-white" />
              <span>Đang tạo tài khoản...</span>
            </>
          ) : (
            <>
              <span>Đăng ký ngay</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      {/* 6. Chuyển hướng Đăng nhập (Redirect to Login) */}
      <div className="border-t border-[#F3E9DD] pt-3 text-center mt-0.5">
        <p className="text-[13px] sm:text-[14px] text-[#756A63] font-['Plus_Jakarta_Sans']">
          Đã có tài khoản?{' '}
          <button
            type="button"
            onClick={handleGoToLogin}
            className="font-bold text-[#D35400] hover:underline cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </p>
        <span className="text-[11px] text-[#9E928A] mt-1.5 block font-['Plus_Jakarta_Sans']">
          Không chia sẻ mật khẩu hoặc mã OTP với người khác.
        </span>
      </div>
    </AuthShell>
  );
};

export default RegisterPage;
