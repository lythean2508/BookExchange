import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiResponse, ApiMessageResponse } from '@/types/api';
import {
  RegisterRequest,
  LoginRequest,
  VerifyRequest,
  EmailRequest,
  ResetRequest,
  AuthTokenResponse,
  UserProfileDTO,
  GoogleCredential,
  GoogleChallenge,
  GoogleAccountStatus,
  GoogleAuthResponse,
  GoogleRegisterRequest,
} from '../types';

export const authApi = {
  googleChallenge: (): Promise<ApiResponse<GoogleChallenge>> =>
    axiosClient.post('/auth/google/challenge'),
  loginGoogle: (input: GoogleCredential): Promise<ApiResponse<GoogleAuthResponse>> =>
    axiosClient.post('/auth/google', input),
  registerGoogle: (input: GoogleRegisterRequest): Promise<ApiResponse<GoogleAuthResponse>> =>
    axiosClient.post('/auth/google/register', input),
  googleStatus: (): Promise<ApiResponse<GoogleAccountStatus>> =>
    axiosClient.get('/me/google'),
  linkGoogle: (input: GoogleCredential): Promise<ApiResponse<GoogleAccountStatus>> =>
    axiosClient.post('/me/google', input),
  unlinkGoogle: (): Promise<ApiResponse<GoogleAccountStatus>> =>
    axiosClient.delete('/me/google'),
  /**
   * Lấy hồ sơ tài khoản đang đăng nhập (GET /api/v1/me)
   */
  getMe: (): Promise<ApiResponse<UserProfileDTO>> => {
    return axiosClient.get(ENDPOINTS.ME.PROFILE);
  },

  /**
   * Đăng ký tài khoản sinh viên (POST /api/v1/auth/register)
   * Tạo tài khoản MEMBER / PENDING_VERIFICATION và kích hoạt gửi OTP xác minh
   */
  register: (payload: RegisterRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.REGISTER, payload);
  },

  /**
   * Đăng nhập lấy JWT Access Token (POST /api/v1/auth/login)
   * Chỉ tài khoản có trạng thái ACTIVE mới được cấp quyền đăng nhập
   */
  login: (payload: LoginRequest): Promise<ApiResponse<AuthTokenResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.LOGIN, payload);
  },

  /**
   * Xác minh mã OTP kích hoạt tài khoản sinh viên (POST /api/v1/auth/verify-email)
   */
  verifyEmail: (payload: VerifyRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.VERIFY_EMAIL, payload);
  },

  /**
   * Yêu cầu gửi lại mã OTP xác minh tài khoản (POST /api/v1/auth/resend-verification)
   */
  resendVerification: (payload: EmailRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.RESEND_VERIFICATION, payload);
  },

  /**
   * Yêu cầu gửi mã OTP đặt lại mật khẩu (POST /api/v1/auth/forgot-password)
   */
  forgotPassword: (payload: EmailRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
  },

  /**
   * Đặt lại mật khẩu bằng mã OTP (POST /api/v1/auth/reset-password)
   */
  resetPassword: (payload: ResetRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.AUTH.RESET_PASSWORD, payload);
  },
};
