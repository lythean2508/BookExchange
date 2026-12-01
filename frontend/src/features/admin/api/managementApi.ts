import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, HealthCheckResponse, PaginatedResponse } from '@/types/api';
import type { MapPoint } from '@/features/maps/types';
import type { AdminLog, AnnouncementBody, AnnouncementResult, CatalogResource, CatalogRow, LiveAdminUser, LogSearch, UserAction, UserRole, UserSearch } from '../types/management';

export const managementApi = {
  users: (params: UserSearch): Promise<PaginatedResponse<LiveAdminUser>> => axiosClient.get(ENDPOINTS.ADMIN.USERS, { params: { ...params, status: params.status || undefined, size: 20 } }),
  user: (id: number): Promise<ApiResponse<LiveAdminUser>> => axiosClient.get(ENDPOINTS.ADMIN.USER_DETAIL(id)),
  action: (id: number, action: UserAction, reason: string): Promise<ApiResponse<LiveAdminUser>> => axiosClient.put(ENDPOINTS.ADMIN.USER_ACTION(id), { action, reason: reason.trim() || null }),
  role: (id: number, role: UserRole): Promise<ApiResponse<LiveAdminUser>> => axiosClient.put(ENDPOINTS.ADMIN.USER_ROLE(id), { role }),
  note: (id: number, note: string): Promise<ApiResponse<LiveAdminUser>> => axiosClient.put(ENDPOINTS.ADMIN.USER_NOTE(id), { note }),
  catalog: (resource: CatalogResource, page: number, universityId?: number): Promise<PaginatedResponse<CatalogRow>> => axiosClient.get(ENDPOINTS.ADMIN.CATALOG(resource), { params: { page, size: 50, universityId } }),
  catalogDetail: (resource: CatalogResource, id: number): Promise<ApiResponse<CatalogRow>> => axiosClient.get(ENDPOINTS.ADMIN.CATALOG_DETAIL(resource, id)),
  createCatalog: (resource: CatalogResource, body: CatalogRow): Promise<ApiResponse<CatalogRow>> => axiosClient.post(ENDPOINTS.ADMIN.CATALOG(resource), body),
  updateCatalog: (resource: CatalogResource, id: number, body: CatalogRow): Promise<ApiResponse<CatalogRow>> => axiosClient.put(ENDPOINTS.ADMIN.CATALOG_DETAIL(resource, id), body),
  deleteCatalog: (resource: CatalogResource, id: number): Promise<ApiResponse<null>> => axiosClient.delete(ENDPOINTS.ADMIN.CATALOG_DETAIL(resource, id)),
  campusLocation: (id: number, point: MapPoint): Promise<ApiResponse<MapPoint>> => axiosClient.put(ENDPOINTS.ADMIN.CAMPUS_LOCATION(id), point),
  logs: (params: LogSearch): Promise<PaginatedResponse<AdminLog>> => axiosClient.get(ENDPOINTS.ADMIN.LOGS, { params: { ...params, action: params.action || undefined, size: 20 } }),
  announce: (body: AnnouncementBody): Promise<ApiResponse<AnnouncementResult>> => axiosClient.post(ENDPOINTS.ADMIN.ANNOUNCEMENTS, body),
  batch: (ids: number[], decision: 'approve' | 'reject', reasons: string[]): Promise<ApiResponse<{ updatedCount: number }>> => axiosClient.put(ENDPOINTS.ADMIN.BATCH_MODERATION, { ids, decision, reasons, note: null }),
  health: (): Promise<ApiResponse<HealthCheckResponse>> => axiosClient.get(ENDPOINTS.SYSTEM.HEALTH),
};
