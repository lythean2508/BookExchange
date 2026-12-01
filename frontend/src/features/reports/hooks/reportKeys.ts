import { BackendReportStatus } from '@/types/api';

export const reportKeys = {
  all: ['reports'] as const,
  myList: (params?: { status?: BackendReportStatus; page?: number; size?: number }) =>
    [...reportKeys.all, 'me', params] as const,
};
