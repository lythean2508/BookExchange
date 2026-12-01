import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { validateImages } from '@/api/contracts';
import { ENV } from '@/configs/env';
import {
  ApiResponse,
  BackendReportReason,
  CreateMemberReportRequest,
  MemberReportDTO,
  PaginatedResponse,
} from '@/types/api';
import { ReportReason } from '@/types/report';

import { CreateMemberReportInput, GetMyReportsParams } from '../types';

const REASON_MAPPING: Record<ReportReason | BackendReportReason, BackendReportReason> = {
  SCAM_DEPOSIT: 'FRAUD',
  FRAUD: 'FRAUD',
  WRONG_DESCRIPTION: 'INAPPROPRIATE',
  HARASSMENT: 'INAPPROPRIATE',
  INAPPROPRIATE: 'INAPPROPRIATE',
  NO_SHOW: 'NO_SHOW',
  FAKE_STUDENT_SPAM: 'SPAM',
  SPAM: 'SPAM',
  PROHIBITED_COPYRIGHT: 'COPYRIGHT',
  COPYRIGHT: 'COPYRIGHT',
  OTHER: 'OTHER',
};

export const mapReportReasonToBackend = (
  reason: ReportReason | BackendReportReason
): BackendReportReason => {
  return REASON_MAPPING[reason] || 'OTHER';
};

export const reportApi = {
  /**
   * Gửi báo cáo vi phạm mới (POST /api/v1/reports)
   * Có ảnh: multipart/form-data với files (tối đa 6); không có ảnh: application/json.
   */
  createReport: (
    input: CreateMemberReportInput
  ): Promise<ApiResponse<MemberReportDTO>> => {
    const jsonPayload: CreateMemberReportRequest & {
      targetLabel?: string;
      proofFileNames?: string[];
    } = {
      targetType: input.targetType,
      targetId: Number(input.targetId),
      reason: mapReportReasonToBackend(input.reason),
      description: input.description.trim(),
    };

    if (ENV.USE_MOCK) {
      if (input.targetLabel) {
        jsonPayload.targetLabel = input.targetLabel;
      }
      if (input.proofImages && input.proofImages.length > 0) {
        jsonPayload.proofFileNames = input.proofImages.map((f) => f.name);
      }
    }

    if (!Number.isSafeInteger(jsonPayload.targetId) || jsonPayload.targetId < 1) throw new Error('Đối tượng báo cáo không hợp lệ.');
    if (!ENV.USE_MOCK && input.proofImages?.length) {
      validateImages(input.proofImages);
      const form=new FormData();
      Object.entries(jsonPayload).forEach(([key,value])=>form.append(key,String(value)));
      input.proofImages.forEach(file=>form.append('files',file));
      return axiosClient.post(ENDPOINTS.REPORTS.CREATE,form);
    }
    return axiosClient.post(ENDPOINTS.REPORTS.CREATE, jsonPayload);
  },

  /**
   * Xem danh sách báo cáo vi phạm tôi đã gửi (GET /api/v1/me/reports)
   */
  getMyReports: (
    params?: GetMyReportsParams
  ): Promise<PaginatedResponse<MemberReportDTO>> => {
    return axiosClient.get(ENDPOINTS.REPORTS.MY_REPORTS, {
      params,
    }) as unknown as Promise<PaginatedResponse<MemberReportDTO>>;
  },
};
