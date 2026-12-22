import { ApiMessageResponse, HealthCheckResponse } from '@/types/api';

// ============================================================================
// BACKEND API DTOs & SCHEMAS (Spring Boot OpenAPI 3.0.3)
// ============================================================================

/**
 * Payload đăng ký sinh viên (POST /api/v1/auth/register)
 * Lưu ý: Chọn ID trường/campus đã có trong MySQL; Không nhận role/status/trustScore từ client
 */
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  studentCode: string;
  universityId: number;
  campusId?: number | null;
}

/**
 * Payload đăng nhập (POST /api/v1/auth/login)
 */
export interface LoginRequest {
  rememberMe?: boolean;
  email: string;
  password: string;
}

export interface GoogleCredential {
  credential: string;
  nonce: string;
}

export interface GoogleChallenge {
  clientId: string | null;
  nonce: string | null;
}

export interface GoogleRegistrationOffer {
  registrationToken: string;
  email: string;
  fullName: string;
}

export interface GoogleRegisterRequest {
  registrationToken: string;
  fullName: string;
  studentCode: string;
  universityId: number;
  campusId: number;
  acceptedTerms: boolean;
}

export type GoogleAuthResponse = AuthTokenResponse | GoogleRegistrationOffer | { verificationEmail: string };

export interface GoogleAccountStatus {
  enabled: boolean;
  linked: boolean;
}

/**
 * Payload xác minh email bằng mã OTP (POST /api/v1/auth/verify-email)
 */
export interface VerifyRequest {
  email: string;
  otp: string;
}

/**
 * Payload gửi yêu cầu OTP qua email (POST /api/v1/auth/resend-verification & forgot-password)
 */
export interface EmailRequest {
  email: string;
}

/**
 * Payload đặt lại mật khẩu bằng OTP (POST /api/v1/auth/reset-password)
 */
export interface ResetRequest {
  email: string;
  otp: string;
  newPassword: string;
}

/**
 * Thông tin tóm tắt của người dùng trả về cùng JWT
 */
export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  school?: string;
  campusName?: string;
  studentId?: string;
  role?: 'STUDENT' | 'ADMIN' | 'MEMBER';
  status?: 'ACTIVE' | 'PENDING_VERIFICATION' | 'LOCKED';
  avatarInitial?: string;
  avatarUrl?: string;
  reputationRating?: number;
}

/**
 * Thông tin hồ sơ sinh viên đầy đủ (Profile schema trong OpenAPI)
 */
export interface UserProfileDTO {
  userId: number;
  email: string;
  fullName: string;
  studentCode: string;
  universityId: number;
  universityName?: string | null;
  campusId?: number | null;
  phone?: string | null;
  avatar?: string | null;
  trustScore: number;
  reviewCount: number;
  role: 'MEMBER' | 'ADMIN' | string;
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'LOCKED' | string;
}

/**
 * Phản hồi xác thực thành công chứa JWT token (Token schema trong OpenAPI)
 */
export interface AuthTokenResponse {
  accessToken: string;
  tokenType?: string;
  expiresIn?: number;
  user?: AuthUserSummary;
}

// Re-export common responses for convenience
export type { ApiMessageResponse, HealthCheckResponse };

// ============================================================================
// FRONTEND FORM & COMPONENT PROPS (Centralized Types)
// ============================================================================

export interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  campusId?: number | string;
  agreedTerms: boolean;
}

export interface RegisterPageProps {
  onNavigateLogin?: () => void;
  onBackToHome?: () => void;
  onRegisterSuccess?: (user: { name: string; email: string; isEdu: boolean }) => void;
}

export interface RegisterResponse {
  user: {
    id: string;
    name: string;
    email: string;
    school: string;
    isVerifiedEdu: boolean;
  };
  token?: string;
}

export interface OtpVerificationProps {
  email?: string;
  fullName?: string;
  isResetPassword?: boolean;
  backButtonLabel?: string;
  onVerifySuccess?: (otp: string) => void;
  onResendOtp?: () => Promise<void> | void;
  onBackToRegister?: () => void;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginPageProps {
  onNavigateRegister?: () => void;
  onForgotPassword?: () => void;
  onBackToHome?: () => void;
  onLoginSuccess?: (userData: {
    id: string;
    email: string;
    name: string;
    school: string;
    role: 'STUDENT' | 'ADMIN';
  }) => void;
}

export interface ForgotPasswordPageProps {
  onBackToLogin?: () => void;
  onSubmitSuccess?: (identity: string) => void;
}

export interface ResetPasswordPageProps {
  email?: string;
  onResetSuccess?: () => void;
  onBackToLogin?: () => void;
  onResendOtp?: () => Promise<void> | void;
}
