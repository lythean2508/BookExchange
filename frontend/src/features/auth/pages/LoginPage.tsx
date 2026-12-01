import { GoogleSignIn } from '@/features/auth/components/GoogleSignIn';
import type { AuthTokenResponse } from '@/features/auth/types';
import { AuthShell } from '@/layouts/AuthLayout/AuthShell';
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useLogin } from '../hooks/useLogin';
import { LoginPageProps } from '../types';

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateRegister,
  onForgotPassword,
  onBackToHome,
  onLoginSuccess,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();

  const rawRedirect = searchParams.get('redirect') || '';
  const safeRedirectTarget =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : ROUTES.HOME;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isLoading = loginMutation.isPending;

  const handleReturnHome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigate(ROUTES.HOME);
    }
  };

  const handleGoToRegister = () => {
    if (onNavigateRegister) {
      onNavigateRegister();
    } else {
      navigate(ROUTES.AUTH.REGISTER);
    }
  };

  const handleForgotPass = () => {
    if (onForgotPassword) {
      onForgotPassword();
    } else {
      navigate(ROUTES.AUTH.FORGOT_PASSWORD);
    }
  };

  const completeLogin = (response: AuthTokenResponse) => {
    if (onLoginSuccess && response?.user) {
      onLoginSuccess({
        id: response.user.id,
        email: response.user.email,
        name: response.user.name,
        school: response.user.school || 'ĐHQG-HCM',
        role: response.user.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
      });
    }
    const hasExplicitRedirect =
      rawRedirect.startsWith('/') && !rawRedirect.startsWith('//');
    const destination =
      !hasExplicitRedirect && response?.user?.role === 'ADMIN'
        ? ROUTES.ADMIN.DASHBOARD
        : safeRedirectTarget;
    navigate(destination);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage('Vui lòng nhập địa chỉ email của bạn.');
      return;
    }

    if (!password) {
      setErrorMessage('Vui lòng nhập mật khẩu.');
      return;
    }

    loginMutation.mutate(
      { email: email.trim(), password, rememberMe },
      {
        onSuccess: ({ data }) => completeLogin(data),
        onError: (err) => {
          setErrorMessage(err.message || 'Đăng nhập không thành công.');
        },
      }
    );
  };

  return (
    <AuthShell>
      {/* 1. Nút quay lại (Top Back Navigation) */}
      <button
        type="button"
        onClick={handleReturnHome}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756A63] hover:text-[#221A14] transition-colors w-fit cursor-pointer group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        <span>Về trang chủ</span>
      </button>

      {/* 2. Tiêu đề Form (Header Titles) */}
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">
          Đăng nhập
        </h1>
        <p className="text-[15px] text-[#756A63] leading-relaxed mt-1 font-['Plus_Jakarta_Sans']">
          Chào mừng bạn trở lại! Vui lòng nhập thông tin để truy cập tài khoản
          UniPass.
        </p>
      </div>

      {/* Thông báo lỗi nếu có */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form trường nhập liệu */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* 3.1. Email hoặc Email trường (.edu.vn) * */}
        <div>
          <label
            htmlFor="login-page-email"
            className="text-sm font-semibold text-[#221A14] mb-1.5 block font-['Plus_Jakarta_Sans']"
          >
            Email hoặc Email trường (.edu.vn) *
          </label>
          <div className="relative">
            <input
              id="login-page-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nguyenhuybinh370@gmail.com"
              disabled={isLoading}
              className="w-full h-[46px] pl-3.5 pr-10 rounded-xl border border-[#E6DACD] text-[15px] text-[#221A14] placeholder:text-[#9E928A] bg-white focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] disabled:bg-gray-50"
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#756A63] pointer-events-none">
              <Mail className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* 3.2. Mật khẩu * */}
        <div>
          <label
            htmlFor="login-page-password"
            className="text-sm font-semibold text-[#221A14] mb-1.5 block font-['Plus_Jakarta_Sans']"
          >
            Mật khẩu *
          </label>
          <div className="relative">
            <input
              id="login-page-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              disabled={isLoading}
              className="w-full h-[46px] pl-3.5 pr-10 rounded-xl border border-[#E6DACD] text-[15px] text-[#221A14] placeholder:text-[#9E928A] bg-white focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] disabled:bg-gray-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#756A63] hover:text-[#221A14] transition-colors p-1 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* 3.3. Hàng Ghi nhớ & Quên mật khẩu */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-[#E6DACD] text-[#D35400] focus:ring-[#D35400] focus:ring-offset-0 cursor-pointer accent-[#D35400]"
            />
            <span className="text-[13px] text-[#756A63] font-['Plus_Jakarta_Sans']">
              Ghi nhớ đăng nhập
            </span>
          </label>

          <button
            type="button"
            onClick={handleForgotPass}
            className="text-xs font-semibold text-[#D35400] hover:underline cursor-pointer"
          >
            Quên mật khẩu?
          </button>
        </div>

        {/* 4. Nút Submit Chính (Primary Submit Button) */}
        <button
          type="submit"
          disabled={isLoading}
          className="ui-button ui-button-primary w-full min-h-12 mt-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Đang đăng nhập...</span>
            </>
          ) : (
            <>
              <span>Đăng nhập</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <GoogleSignIn disabled={isLoading} onCredential={async input => {
        setErrorMessage(null);
        try {
          const { data } = await loginMutation.mutateAsync({ ...input, rememberMe });
          completeLogin(data);
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Đăng nhập Google không thành công.');
        }
      }} />

      {/* 7. Banner Nhắc nhở An toàn Sinh viên */}
      <div className="w-full p-3.5 bg-[#FDF3E1] rounded-xl flex items-start gap-3 border border-[#F5D7B2]/60 mt-1">
        <ShieldAlert className="w-4 h-4 text-[#9E3D00] shrink-0 mt-0.5" />
        <p className="text-[13px] font-semibold text-[#221A14] leading-snug font-['Plus_Jakarta_Sans']">
          Ưu tiên hẹn gặp tại sảnh KTX hoặc căn tin trường để kiểm tra đồ trực
          tiếp trước khi giao dịch.
        </p>
      </div>

      {/* 8. Footer Chuyển hướng Đăng ký */}
      <div className="text-center pt-2">
        <p className="text-[13px] text-[#756A63] font-['Plus_Jakarta_Sans']">
          Chưa có tài khoản?{' '}
          <button
            type="button"
            onClick={handleGoToRegister}
            className="text-sm font-bold text-[#D35400] hover:underline cursor-pointer"
          >
            Đăng ký ngay
          </button>
        </p>
        <span className="text-[11px] font-medium text-[#9E928A] text-center block mt-2 font-['Plus_Jakarta_Sans']">
          Không chia sẻ mật khẩu hoặc mã OTP với người khác.
        </span>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
