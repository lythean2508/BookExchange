import { axiosClient } from '@/api/axiosClient';
import { ENV } from '@/configs/env';
import { ENDPOINTS } from '@/api/endpoints';
import {
  ApiResponse,
  BackendAdminDashboardDTO,
  BackendAdminReportModerationRequest,
  BackendItemModerationRequest,
} from '@/types/api';

import {
  AdminAuditFilter,
  AdminAuditListResponseData,
  AdminBatchModerationPayload,
  AdminCatalogFilter,
  AdminCatalogOverviewResponse,
  AdminCategoryFormPayload,
  AdminCategoryGroupItem,
  AdminDashboardFilter,
  AdminDashboardStats,
  AdminModerationPayload,
  AdminPendingPost,
  AdminPendingPostFilter,
  AdminPendingPostsResponseData,
  AdminReportActionPayload,
  AdminReportFilter,
  AdminReportListResponseData,
  AdminStudentCatalogSuggestion,
  AdminSubjectFormPayload,
  AdminSubjectItem,
  AdminSuggestionDecisionPayload,
  AdminUserActionPayload,
  AdminUserFilter,
  AdminUserItem,
  AdminUserListResponseData,
  AdminUserNotePayload,
  AdminViolationReport,
} from '../types';

export const adminApi = {
  getDashboardStats: async (
    params?: Partial<AdminDashboardFilter>
  ): Promise<ApiResponse<AdminDashboardStats>> => {
    if (!ENV.USE_MOCK) {
      const days = params?.range === 'TODAY' ? 1 : params?.range === '30D' ? 30 : 7;
      const res = (await axiosClient.get(ENDPOINTS.ADMIN.DASHBOARD, {
        params: { days, top: 4 },
      })) as unknown as ApiResponse<BackendAdminDashboardDTO>;

      const d = res.data;
      return {
        ...res,
        data: {
          rangeLabel: `${days} ngày gần nhất`,
          campusLabel: 'Toàn hệ thống ĐHQG TP.HCM',
          semesterLabel: 'Học kỳ hiện tại',
          pendingPostsCount: d.pendingItems ?? 0,
          pendingReportsCount: d.openReports ?? 0,
          kpis: {
            newPostsCount: d.newItems ?? 0,
            newPostsGrowthText: `${days} ngày gần nhất`,
            completionRatePercent: Number((d.exchangeSuccessRate ?? 0).toFixed(1)),
            completedTradesCount: d.completedExchanges ?? 0,
            freeItemsConnectedCount: d.reportedItems ?? 0,
            freeItemsShareText: `${d.exchangeRequests ?? 0} đề xuất`,
            pendingReportsCount: d.openReports ?? 0,
            pendingReportsNote: 'Báo cáo đang mở từ hệ thống',
          },
          weeklyTrend: [],
          highDemandSubjects: (d.topSubjects || []).map((subj) => ({
            courseCode: subj.subjectCode,
            title: subj.subjectName,
            searches: subj.itemCount,
            liquidityPercent: Math.min(100, Math.max(15, subj.itemCount * 10)),
          })),
        },
      };
    }
    return axiosClient.get(ENDPOINTS.ADMIN.STATS, { params });
  },

  getBackendDashboard: (params?: {
    days?: number;
    top?: number;
  }): Promise<ApiResponse<BackendAdminDashboardDTO>> => {
    return axiosClient.get(ENDPOINTS.ADMIN.DASHBOARD, { params });
  },

  getPendingItems: (
    params?: Partial<AdminPendingPostFilter>
  ): Promise<ApiResponse<AdminPendingPostsResponseData>> => {
    if (!ENV.USE_MOCK) {
      return axiosClient.get(ENDPOINTS.ADMIN.ITEMS, {
        params: { page: params?.page ?? 0, size: params?.size ?? 20 },
      });
    }
    return axiosClient.get(ENDPOINTS.ADMIN.ITEMS, { params });
  },

  moderateItem: (
    id: string,
    payload: AdminModerationPayload
  ): Promise<ApiResponse<AdminPendingPost>> => {
    if (!ENV.USE_MOCK) {
      const bePayload: BackendItemModerationRequest = {
        approve: payload.decision === 'approve',
        reason:
          payload.decision === 'reject'
            ? [
                ...(payload.reasons || []),
                payload.note || '',
              ]
                .filter(Boolean)
                .join(' — ') || 'Không đạt tiêu chuẩn kiểm duyệt'
            : null,
      };
      return axiosClient.put(ENDPOINTS.ADMIN.MODERATION(id), bePayload);
    }
    return axiosClient.put(ENDPOINTS.ADMIN.MODERATION(id), payload);
  },

  moderateBackendItem: (
    id: string | number,
    payload: BackendItemModerationRequest
  ): Promise<ApiResponse<unknown>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.MODERATION(id), payload);
  },

  batchModerateItems: (
    payload: AdminBatchModerationPayload
  ): Promise<ApiResponse<{ updatedCount: number; ids: string[] }>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.MODERATION('batch'), payload);
  },

  getViolationReports: (
    params?: Partial<AdminReportFilter>
  ): Promise<ApiResponse<AdminReportListResponseData>> => {
    if (!ENV.USE_MOCK) {
      const statusMap: Record<string, string | undefined> = {
        PENDING: 'OPEN',
        RESOLVED: 'RESOLVED',
        DISMISSED: 'DISMISSED',
      };
      return axiosClient.get(ENDPOINTS.ADMIN.REPORTS, {
        params: {
          status: params?.status ? statusMap[params.status] : undefined,
          page: params?.page ?? 0,
          size: params?.size ?? 20,
        },
      });
    }
    return axiosClient.get(ENDPOINTS.ADMIN.REPORTS, { params });
  },

  handleViolationReport: (
    id: string,
    payload: AdminReportActionPayload
  ): Promise<ApiResponse<AdminViolationReport>> => {
    if (!ENV.USE_MOCK) {
      const bePayload: BackendAdminReportModerationRequest = {
        status: payload.action === 'DISMISS' ? 'DISMISSED' : 'RESOLVED',
        adminNote:
          payload.note?.trim() ||
          (payload.action === 'DISMISS'
            ? 'Bác bỏ báo cáo sau khi rà soát.'
            : 'Đã xử lý báo cáo vi phạm theo quy định UniPass.'),
      };
      return axiosClient.put(ENDPOINTS.ADMIN.REPORT_MODERATION(id), bePayload);
    }
    return axiosClient.put(ENDPOINTS.ADMIN.REPORT_ACTION(id), payload);
  },

  moderateBackendReport: (
    reportId: string | number,
    payload: BackendAdminReportModerationRequest
  ): Promise<ApiResponse<unknown>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.REPORT_MODERATION(reportId), payload);
  },

  getUsers: (
    params?: Partial<AdminUserFilter>
  ): Promise<ApiResponse<AdminUserListResponseData>> => {
    return axiosClient.get(ENDPOINTS.ADMIN.USERS, { params });
  },

  getUserDetail: (id: string): Promise<ApiResponse<AdminUserItem>> => {
    return axiosClient.get(ENDPOINTS.ADMIN.USER_DETAIL(id));
  },

  handleUserAction: (
    id: string,
    payload: AdminUserActionPayload
  ): Promise<ApiResponse<AdminUserItem>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.USER_ACTION(id), payload);
  },

  updateUserNote: (
    id: string,
    payload: AdminUserNotePayload
  ): Promise<ApiResponse<AdminUserItem>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.USER_NOTE(id), payload);
  },

  getCatalogOverview: (
    params?: Partial<AdminCatalogFilter>
  ): Promise<ApiResponse<AdminCatalogOverviewResponse>> => {
    return axiosClient.get(ENDPOINTS.ADMIN.SUBJECTS, { params });
  },

  createSubject: (
    payload: AdminSubjectFormPayload
  ): Promise<ApiResponse<AdminSubjectItem>> => {
    return axiosClient.post(ENDPOINTS.ADMIN.SUBJECTS, payload);
  },

  updateSubject: (
    id: string,
    payload: Partial<AdminSubjectFormPayload>
  ): Promise<ApiResponse<AdminSubjectItem>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.SUBJECT_DETAIL(id), payload);
  },

  createCategoryGroup: (
    payload: AdminCategoryFormPayload
  ): Promise<ApiResponse<AdminCategoryGroupItem>> => {
    return axiosClient.post(ENDPOINTS.ADMIN.CATEGORIES, payload);
  },

  updateCategoryGroup: (
    id: string,
    payload: Partial<AdminCategoryFormPayload>
  ): Promise<ApiResponse<AdminCategoryGroupItem>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.CATEGORY_DETAIL(id), payload);
  },

  decideCatalogSuggestion: (
    id: string,
    payload: AdminSuggestionDecisionPayload
  ): Promise<ApiResponse<AdminStudentCatalogSuggestion>> => {
    return axiosClient.put(ENDPOINTS.ADMIN.SUGGESTION_DECISION(id), payload);
  },

  getAuditLogs: (
    params?: Partial<AdminAuditFilter>
  ): Promise<ApiResponse<AdminAuditListResponseData>> => {
    return axiosClient.get(ENDPOINTS.ADMIN.LOGS, { params });
  },
};
