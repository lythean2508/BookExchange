import { GoogleSignIn } from '@/features/auth/components/GoogleSignIn';
import type { AuthTokenResponse } from '@/features/auth/types';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Eye, EyeOff, Loader2 } from 'lucide-react';
import { LoginModalProps } from '@/types/auth';
import { useLogin } from '@/features/auth/hooks';

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSwitchToRegister,
  onForgotPassword,
  onLoginSuccess,
}) => {
  const loginMutation = useLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isLoading = loginMutation.isPending;

  const modalRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // 1. Khóa cuộn trang khi Modal mở (Scroll Lock)
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      // Tự động focus vào ô email khi mở
      const timer = setTimeout(() => {
        emailInputRef.current?.focus();
      }, 150);

      return () => {
        document.body.style.overflow = originalOverflow;
        clearTimeout(timer);
      };
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setErrorMessage(null);
    onClose();
  }, [onClose]);

  // 2. Lắng nghe phím Escape để đóng Modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  // Xử lý gửi Form Đăng nhập
  const completeLogin = (response: AuthTokenResponse) => {
    if (onLoginSuccess && response?.user) {
      onLoginSuccess({
        id: response.user.id,
        email: response.user.email,
        avatarUrl: response.user.avatarUrl,
        name: response.user.name,
        school: response.user.school ?? '',
        role: response.user.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
        avatarInitial:
          response.user.avatarInitial ||
          response.user.name.charAt(0).toUpperCase(),
        reputationRating: response.user.reputationRating ?? 0,
      });
    }
    onClose();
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
      { email: email.trim(), password },
      {
        onSuccess: ({ data }) => completeLogin(data),
        onError: (err) => {
          setErrorMessage(err.message || 'Đăng nhập không thành công.');
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D241E]/40 backdrop-blur-[2px] transition-opacity duration-200 animate-in fade-in"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      {/* Khung Modal Container (Chặn click lan truyền ra ngoài) */}
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] sm:max-w-[460px] bg-white rounded-[20px] border border-[#EFE6DC] shadow-[0_12px_36px_rgba(45,36,30,0.18)] p-6 sm:p-8 animate-in zoom-in-95 duration-200 ease-out"
      >
        {/* Nút đóng (Close Button ở góc trên bên phải) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng cửa sổ đăng nhập"
          className="absolute top-5 right-5 p-1.5 text-[#786D65] hover:text-[#2D241E] hover:bg-[#FAF8F5] rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề Modal (H2) */}
        <h2
          id="login-modal-title"
          className="text-center text-[24px] font-bold text-[#2D241E] font-heading mb-2"
        >
          Đăng nhập
        </h2>

        {/* Mô tả ngắn (Subtitle) */}
        <p className="text-center text-[13px] leading-relaxed text-[#786D65] font-body mb-6">
          Vui lòng đăng nhập để trao đổi, nhận đồ 0đ và tương tác cùng cộng đồng sinh viên.
        </p>

        {/* Thông báo lỗi nếu có */}
        {errorMessage && (
          <div className="mb-4 p-2.5 rounded-[10px] bg-red-50 border border-red-200 text-red-600 text-xs font-medium animate-in fade-in">
            {errorMessage}
          </div>
        )}

        {/* Form Đăng nhập */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* 1. Trường Email */}
          <div>
            <label
              htmlFor="login-email"
              className="block font-bold text-[13px] text-[#2D241E] mb-1.5"
            >
              Email
            </label>
            <input
              ref={emailInputRef}
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email của bạn (ưu tiên email @...edu.vn)"
              disabled={isLoading}
              className="w-full h-[42px] px-3.5 py-2.5 text-[14px] text-[#2D241E] placeholder:text-[#9E928A] bg-white border border-[#EBE3D8] rounded-[10px] focus:border-[#D9531E] focus:ring-2 focus:ring-[#D9531E]/20 outline-none transition-all"
            />
          </div>

          {/* 2. Trường Mật khẩu */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="font-bold text-[13px] text-[#2D241E]"
              >
                Mật khẩu
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-[12px] font-medium text-[#D9531E] hover:underline cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                disabled={isLoading}
                className="w-full h-[42px] pl-3.5 pr-10 py-2.5 text-[14px] text-[#2D241E] placeholder:text-[#9E928A] bg-white border border-[#EBE3D8] rounded-[10px] focus:border-[#D9531E] focus:ring-2 focus:ring-[#D9531E]/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E928A] hover:text-[#2D241E] transition-colors p-1 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Nút Primary CTA: Đăng nhập */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[44px] mt-2 bg-[#D9531E] hover:bg-[#B94600] active:scale-[0.99] text-white font-bold text-[15px] rounded-[10px] shadow-warm-xs transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <span>Đăng nhập</span>
            )}
          </button>
        </form>

        <GoogleSignIn disabled={isLoading} onCredential={async input => {
        setErrorMessage(null);
        try {
          const { data } = await loginMutation.mutateAsync({ ...input });
          completeLogin(data);
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Đăng nhập Google không thành công.');
        }
      }} />

        {/* Footer Text */}
        <p className="text-center text-[13px] text-[#786D65] mt-6">
          Chưa có tài khoản?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-bold text-[#D9531E] hover:underline cursor-pointer"
          >
            Đăng ký tài khoản mới
          </button>
        </p>
      </div>
    </div>
  );
};
