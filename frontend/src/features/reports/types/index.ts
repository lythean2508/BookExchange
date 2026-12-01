import { BackendReportReason, BackendReportStatus, MemberReportDTO } from '@/types/api';
import { ReportReason } from '@/types/report';

export type MyReportStatusTab = 'ALL' | BackendReportStatus;

export interface GetMyReportsParams {
  status?: BackendReportStatus;
  page?: number;
  size?: number;
}

export interface CreateMemberReportInput {
  targetType: 'ITEM' | 'USER';
  targetId: number | string;
  targetLabel?: string;
  reason: ReportReason | BackendReportReason;
  description: string;
  proofImages?: File[];
}

export interface MyReportsListProps {
  reports: MemberReportDTO[];
  isLoading: boolean;
  isError: boolean;
  activeStatus: MyReportStatusTab;
  onStatusChange: (status: MyReportStatusTab) => void;
  onRetry: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
