import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiResponse, PaginatedResponse, ApiMessageResponse } from '@/types/api';
import { UserProfileDTO } from '@/features/auth/types';
import { BackendItem } from '@/features/posts/types';
import { ChangePasswordRequest, UpdateProfileRequest, UserReputationDTO } from '../types';

export const profileApi = {
  uploadAvatar: (file: File): Promise<ApiResponse<UserProfileDTO>> => {
    const form = new FormData();
    form.append('file', file);
    return axiosClient.post('/me/avatar', form);
  },
  removeAvatar: (): Promise<ApiResponse<UserProfileDTO>> =>
    axiosClient.delete('/me/avatar'),
  /**
   * Xem hồ sơ của tôi (GET /api/v1/me)
   */
  getProfile: (): Promise<ApiResponse<UserProfileDTO>> => {
    return axiosClient.get(ENDPOINTS.ME.PROFILE);
  },

  /**
   * Cập nhật hồ sơ (PUT /api/v1/me)
   */
  updateProfile: (payload: UpdateProfileRequest): Promise<ApiResponse<UserProfileDTO>> => {
    return axiosClient.put(ENDPOINTS.ME.UPDATE_PROFILE, payload);
  },

  /**
   * Đổi mật khẩu hiện tại (POST /api/v1/me/change-password)
   */
  changePassword: (payload: ChangePasswordRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    return axiosClient.post(ENDPOINTS.ME.CHANGE_PASSWORD, {currentPassword:payload.oldPassword,newPassword:payload.newPassword});
  },

  /**
   * Xem điểm uy tín của tôi (GET /api/v1/me/reputation)
   */
  getReputation: (): Promise<ApiResponse<UserReputationDTO>> => {
    return axiosClient.get(ENDPOINTS.ME.REPUTATION);
  },

  /**
   * Lấy danh sách bài đăng của tôi (GET /api/v1/me/items)
   */
  getMyItems: (params?: {
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<BackendItem>> => {
    return axiosClient.get(ENDPOINTS.ME.ITEMS, {
      params,
    }) as unknown as Promise<PaginatedResponse<BackendItem>>;
  },
};
