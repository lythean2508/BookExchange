import { AuthShell } from '@/layouts/AuthLayout/AuthShell';
import { ENV } from '@/configs/env';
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
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { defaultMockUser } from '@/mocks/data/auth/mockUsers';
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
  const { login } = useAuth();
  const { showToast } = useToast();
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isLoading = loginMutation.isPending || isGoogleLoading;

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
        onSuccess: (response) => {
          if (onLoginSuccess && response.data?.user) {
            onLoginSuccess({
              id: response.data.user.id,
              email: response.data.user.email,
              name: response.data.user.name,
              school: response.data.user.school || 'ĐHQG-HCM',
              role: response.data.user.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
            });
          }
          const hasExplicitRedirect =
            rawRedirect.startsWith('/') && !rawRedirect.startsWith('//');
          const destination =
            !hasExplicitRedirect && response.data?.user?.role === 'ADMIN'
              ? ROUTES.ADMIN.DASHBOARD
              : safeRedirectTarget;
          navigate(destination);
        },
        onError: (err) => {
          setErrorMessage(err.message || 'Đăng nhập không thành công.');
        },
      }
    );
  };

  const handleGoogleLogin = () => {
    if (!ENV.USE_MOCK) {
      showToast({
        type: 'info',
        message:
          'Đăng nhập Google chưa khả dụng. Vui lòng dùng email và mật khẩu.',
      });
      return;
    }
    setIsGoogleLoading(true);
    setTimeout(() => {
      setIsGoogleLoading(false);
      login(defaultMockUser);
      showToast({
        type: 'success',
        message: 'Đăng nhập thành công bằng tài khoản Google!',
      });
      navigate(safeRedirectTarget);
    }, 500);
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

      {/* 5. Divider (Đường phân cách) */}
      <div className="relative my-1 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-[#F3E9DD]" />
        </div>
        <span className="relative z-10 bg-white px-3 text-[11px] font-medium text-[#756A63] whitespace-nowrap font-['Plus_Jakarta_Sans']">
          hoặc đăng nhập với
        </span>
      </div>

      {/* 6. Nút Google SSO */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading}
        className="w-full h-11 bg-white border border-[#E6DACD] hover:bg-[#FAF6F0] rounded-xl shadow-sm flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
      >
        {/* Logo Google 4 màu chính hãng */}
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span className="text-sm font-semibold text-[#221A14] font-['Plus_Jakarta_Sans']">
          Đăng nhập bằng tài khoản Google
        </span>
      </button>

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
