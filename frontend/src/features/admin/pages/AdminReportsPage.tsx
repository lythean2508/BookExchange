import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import { AdminLayoutOutletContext } from '@/types';

import {
  AdminReportBannerToolbar,
  AdminReportEvidenceModal,
  AdminReportTable,
} from '../components';
import { useAdminReports, useHandleReport } from '../hooks';
import {
  AdminReportFilter,
  AdminReportReasonCode,
  AdminReportSanctionAction,
  AdminReportStatus,
  AdminViolationReport,
} from '../types';

export const AdminReportsPage: React.FC = () => {
  const outletContext = useOutletContext<AdminLayoutOutletContext | undefined>();
  const campus = outletContext?.campus || 'ALL';

  const [status, setStatus] = useState<AdminReportStatus>('PENDING');
  const [search, setSearch] = useState('');
  const [reasonCode, setReasonCode] = useState<AdminReportReasonCode>('ALL');
  const [page, setPage] = useState(0);
  const [inspectingReport, setInspectingReport] = useState<AdminViolationReport | null>(null);
  const [actingReportId, setActingReportId] = useState<string | null>(null);

  const filter: AdminReportFilter = useMemo(
    () => ({
      status,
      search,
      reasonCode,
      campus,
      page,
      size: 5,
    }),
    [status, search, reasonCode, campus, page]
  );

  const { data, isLoading, isFetching, isError, refetch } = useAdminReports(filter);
  const { handleReportAsync, isHandlingReport } = useHandleReport();

  const responseData = data?.data;
  const items = useMemo(() => responseData?.items || [], [responseData]);
  const statusCounts = responseData?.statusCounts || {
    PENDING: 0,
    RESOLVED: 0,
    DISMISSED: 0,
  };

  const handleActionSubmit = async (
    report: AdminViolationReport,
    action: AdminReportSanctionAction,
    note: string
  ) => {
    try {
      setActingReportId(report.id);
      await handleReportAsync({
        id: report.id,
        payload: {
          action,
          note: note.trim() || undefined,
        },
      });
      if (inspectingReport?.id === report.id) {
        setInspectingReport(null);
      }
    } finally {
      setActingReportId(null);
    }
  };

  return (
    <div className="space-y-5">
      <AdminReportBannerToolbar
        pendingCount={statusCounts.PENDING}
        avgResponseMinutes={responseData?.avgResponseMinutes ?? 14}
        filter={filter}
        statusCounts={statusCounts}
        isRefreshing={isFetching && !isLoading}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus);
          setPage(0);
        }}
        onSearchChange={(nextSearch) => {
          setSearch(nextSearch);
          setPage(0);
        }}
        onReasonChange={(nextReason) => {
          setReasonCode(nextReason);
          setPage(0);
        }}
        onRefresh={() => refetch()}
      />

      <AdminReportTable
        items={items}
        activeStatus={status}
        page={responseData?.page ?? page}
        size={responseData?.size ?? 5}
        total={responseData?.total ?? 0}
        totalPages={responseData?.totalPages ?? 1}
        isLoading={isLoading}
        isError={isError}
        actingReportId={actingReportId}
        onInspectEvidence={(report) => setInspectingReport(report)}
        onQuickDismiss={(report) => handleActionSubmit(report, 'DISMISS', '')}
        onPageChange={setPage}
        onRetry={() => refetch()}
      />

      <AdminReportEvidenceModal
        report={inspectingReport}
        isOpen={Boolean(inspectingReport)}
        isSubmitting={isHandlingReport}
        onClose={() => setInspectingReport(null)}
        onSubmitAction={handleActionSubmit}
      />
    </div>
  );
};

export default AdminReportsPage;
