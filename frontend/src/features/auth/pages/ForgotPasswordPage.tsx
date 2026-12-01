import { AuthShell } from '@/layouts/AuthLayout/AuthShell';
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  Clock,
  ShieldAlert,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { isValidEmail } from '@/utils/validators';
import { useForgotPassword } from '../hooks/useForgotPassword';
import { ForgotPasswordPageProps } from '../types';

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onBackToLogin,
  onSubmitSuccess,
}) => {
  const navigate = useNavigate();
  const forgotPasswordMutation = useForgotPassword();

  const [identity, setIdentity] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isLoading = forgotPasswordMutation.isPending;

  // Nhận diện kiểu nhập (Email hay Số điện thoại) để đổi icon tương ứng
  const isPhoneNumber = useMemo(() => {
    const trimmed = identity.trim();
    return /^[0-9+ ]+$/.test(trimmed) && trimmed.length > 2;
  }, [identity]);

  const isValidInput = useMemo(() => {
    const trimmed = identity.trim();
    if (!trimmed) return false;
    if (isPhoneNumber) {
      // Số điện thoại Việt Nam tối thiểu 10 chữ số
      return false;
    }
    return isValidEmail(trimmed);
  }, [identity, isPhoneNumber]);

  const handleReturnToLogin = () => {
    if (onBackToLogin) {
      onBackToLogin();
    } else {
      navigate(ROUTES.AUTH.LOGIN);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedIdentity = identity.trim();

    if (!trimmedIdentity) {
      setErrorMessage('Vui lòng nhập email đã đăng ký.');
      return;
    }

    if (!isValidInput) {
      if (isPhoneNumber) {
        setErrorMessage('Khôi phục mật khẩu chỉ hỗ trợ email đã đăng ký.');
      } else {
        setErrorMessage('Địa chỉ email không đúng định dạng.');
      }
      return;
    }

    forgotPasswordMutation.mutate(
      { email: trimmedIdentity },
      {
        onSuccess: () => {
          if (onSubmitSuccess) {
            onSubmitSuccess(trimmedIdentity);
          } else {
            // Chuyển hướng sang trang đặt lại mật khẩu kèm email
            navigate(ROUTES.AUTH.RESET_PASSWORD, {
              state: {
                email: trimmedIdentity,
              },
            });
          }
        },
        onError: (err) => {
          setErrorMessage(
            err.message ||
              'Không thể gửi mã khôi phục mật khẩu. Vui lòng thử lại sau.'
          );
        },
      }
    );
  };

  return (
    <AuthShell>
      {/* 1. Card Icon Graphic: Hộp icon 48x48px nền vàng kem #FDF3E1 bo góc 12px */}
      <div className="w-[48px] h-[48px] rounded-[12px] bg-[#FDF3E1] border border-[#F5D7B2]/50 flex items-center justify-center shrink-0">
        <KeyRound className="w-6 h-6 text-[#9E3D00]" />
      </div>

      {/* 2. Tiêu đề Form (Form Titles) */}
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">
          Quên mật khẩu?
        </h1>
        <p className="font-['Plus_Jakarta_Sans'] text-[15px] text-[#756A63] leading-relaxed mt-1.5">
          Nhập email đã đăng ký, hệ thống sẽ gửi mã xác thực OTP an toàn để đặt
          lại mật khẩu.
        </p>
      </div>

      {/* Thông báo lỗi nếu có */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 3. Trường nhập liệu (Recovery Form Field) */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="recovery-identity"
            className="text-sm font-semibold text-[#221A14] mb-1.5 block font-['Plus_Jakarta_Sans']"
          >
            Email đã đăng ký *
          </label>

          <div className="relative">
            {/* Icon bên trái: Mail hoặc Phone */}
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#756A63] pointer-events-none">
              {isPhoneNumber ? (
                <Phone className="w-4 h-4" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
            </div>

            <input
              id="recovery-identity"
              type="text"
              value={identity}
              onChange={(e) => {
                setIdentity(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="vd: nguyen.van.a@uit.edu.vn"
              disabled={isLoading}
              className="w-full h-[46px] pl-11 pr-4 rounded-[8px] border border-[#E6DACD] text-[15px] text-[#221A14] placeholder:text-[#9E928A] bg-white focus:border-[#D35400] focus:ring-2 focus:ring-[#D35400]/20 shadow-sm transition-all outline-none font-['Plus_Jakarta_Sans'] disabled:bg-gray-50"
            />
          </div>

          {/* Dòng nhắc nhở phụ (Micro-helper) */}
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] font-medium text-[#756A63]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              Mã OTP sẽ được gửi ngay lập tức và có hiệu lực trong vòng 5 phút
            </span>
          </div>
        </div>

        {/* 4. Nút gửi mã OTP (Primary Submit Button) */}
        <button
          type="submit"
          disabled={!identity.trim() || isLoading}
          className="ui-button ui-button-primary w-full min-h-12 mt-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Đang gửi mã xác thực...</span>
            </>
          ) : (
            <>
              <span>Gửi mã xác thực</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {/* 5. Nút quay lại Đăng nhập */}
        <button
          type="button"
          onClick={handleReturnToLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-[#756A63] hover:text-[#221A14] py-1 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại đăng nhập</span>
        </button>
      </form>

      {/* 6. Banner Lưu ý An toàn (Campus Safety Micro-Alert) */}
      <div className="w-full p-3.5 bg-[#FDF3E1] rounded-lg flex items-start gap-2.5 border border-[#F5D7B2]/70 mt-1">
        <ShieldAlert className="w-4 h-4 text-[#9E3D00] shrink-0 mt-0.5" />
        <p className="font-['Plus_Jakarta_Sans'] text-[13px] font-semibold text-[#D35400] leading-snug">
          Lưu ý an toàn: UniPass tuyệt đối không bao giờ yêu cầu bạn cung cấp
          mật khẩu cá nhân hay mã OTP qua Facebook, Zalo hoặc tin nhắn riêng.
        </p>
      </div>
    </AuthShell>
  );
};

export default ForgotPasswordPage;
