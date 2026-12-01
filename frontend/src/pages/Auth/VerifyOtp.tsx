import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { OtpVerificationPage } from '@/features/auth/pages/OtpVerificationPage';
import { ROUTES } from '@/constants/routes';

interface LocationState {
  email?: string;
  fullName?: string;
  isResetPassword?: boolean;
  googleRegistration?: boolean;
}

export const VerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) || {};

  if(!state.email)return <div className="p-8"><p>Chưa có email cần xác minh. Vui lòng đăng ký hoặc gửi lại yêu cầu.</p><button onClick={()=>navigate(ROUTES.AUTH.REGISTER)}>Đăng ký</button></div>;
  return (
    <OtpVerificationPage
      email={state.email}
      fullName={state.fullName || 'Sinh viên UniPass'}
      isResetPassword={Boolean(state.isResetPassword)}
      backButtonLabel={state.googleRegistration ? 'Về trang đăng nhập' : undefined}
      onBackToRegister={() => {
        if (state.googleRegistration) navigate(ROUTES.AUTH.LOGIN);
        else navigate(state.isResetPassword ? ROUTES.AUTH.FORGOT_PASSWORD : ROUTES.AUTH.REGISTER);
      }}
    />
  );
};

export default VerifyOtp;
