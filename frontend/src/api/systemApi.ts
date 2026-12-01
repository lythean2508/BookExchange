import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiResponse, HealthCheckResponse } from '@/types/api';

export const systemApi = {
  /**
   * Kiểm tra kết nối Database & Server (GET /api/v1/health)
   */
  checkHealth: (): Promise<ApiResponse<HealthCheckResponse>> => {
    return axiosClient.get(ENDPOINTS.SYSTEM.HEALTH);
  },
};
