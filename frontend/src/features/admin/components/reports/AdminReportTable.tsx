import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  MapPinOff,
  RefreshCw,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminReportTableProps, AdminViolationReport } from '../../types';

const renderTargetThumb = (report: AdminViolationReport) => {
  if (report.target.thumbnailUrl) {
    return (
      <ApiImage
        src={report.target.thumbnailUrl}
        alt={report.target.title}
        className="w-11 h-11 rounded-xl object-cover border border-[#EBE3D8] shrink-0"
      />
    );
  }

  if (report.target.kind === 'DOCUMENT') {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#FDF1F1] border border-[#F5D0CD] flex items-center justify-center shrink-0">
        <FileText className="w-5 h-5 text-[#D93829]" />
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-xl bg-[#FAF2E8] border border-[#F0DEC8] flex items-center justify-center shrink-0">
      <Store className="w-5 h-5 text-[#9E3D00]" />
    </div>
  );
};

const renderReasonIcon = (report: AdminViolationReport) => {
  switch (report.reasonCode) {
    case 'MOMO_DEPOSIT':
      return <AlertTriangle className="w-3.5 h-3.5 text-[#D93829] shrink-0" />;
    case 'WRONG_DESCRIPTION':
      return <AlertCircle className="w-3.5 h-3.5 text-[#C26D1F] shrink-0" />;
    case 'SPAM':
      return <Layers className="w-3.5 h-3.5 text-[#756A63] shrink-0" />;
    case 'UNSAFE_MEETUP':
      return <MapPinOff className="w-3.5 h-3.5 text-[#C26D1F] shrink-0" />;
    case 'RESTRICTED_DOCS':
      return <Lock className="w-3.5 h-3.5 text-[#D93829] shrink-0" />;
  }
};

const renderSeverityBadge = (report: AdminViolationReport) => {
  if (report.severity === 'CRITICAL') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1F1] border border-[#F5D0CD] text-[#D93829] text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D93829]" />
        Nghiêm trọng
      </span>
    );
  }

  if (report.severity === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF5E7] border border-[#F7DFB9] text-[#C26D1F] text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D35400]" />
        Cảnh báo
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#EBE3D8] text-[#756A63] text-[11px] font-bold">
      Spam
    </span>
  );
};

const renderReporterIcon = (report: AdminViolationReport) => {
  if (report.reporter.kind === 'SYSTEM') {
    return <ShieldCheck className="w-3.5 h-3.5 text-[#1E824C] shrink-0" />;
  }
  if (report.reporter.kind === 'STAFF') {
    return <GraduationCap className="w-3.5 h-3.5 text-[#1E824C] shrink-0" />;
  }
  return <MapPin className="w-3.5 h-3.5 text-[#8C7A6B] shrink-0" />;
};

export const AdminReportTable: React.FC<AdminReportTableProps> = ({
  items,
  activeStatus,
  page,
  size,
  total,
  totalPages,
  isLoading,
  isError,
  actingReportId,
  onInspectEvidence,
  onQuickDismiss,
  onPageChange,
  onRetry,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 space-y-3 ${className}`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`bg-white rounded-2xl border border-[#F5D0CD] p-8 text-center space-y-3 ${className}`}>
        <AlertCircle className="w-8 h-8 text-[#D93829] mx-auto" />
        <p className="font-heading font-bold text-[#2D241E]">
          Không thể tải danh sách báo cáo vi phạm
        </p>
        <p className="text-sm text-[#756A63]">Vui lòng thử làm mới lại dữ liệu.</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Thử lại
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Không có báo cáo vi phạm nào"
        description="Không tìm thấy báo cáo nào phù hợp với bộ lọc hoặc trạng thái đang chọn."
        className={className}
      />
    );
  }

  const startItem = total === 0 ? 0 : page * size + 1;
  const endItem = Math.min((page + 1) * size, total);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index);

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EBE3D8] shadow-xs overflow-hidden ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1060px] border-collapse">
          <thead>
            <tr className="bg-[#FAF6F0]/90 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
              <th className="py-3.5 pl-5 pr-3 w-[125px]">MÃ &amp; THỜI GIAN</th>
              <th className="py-3.5 px-3 w-[280px]">ĐỐI TƯỢNG BỊ BÁO CÁO</th>
              <th className="py-3.5 px-3 w-[145px]">NGƯỜI BÁO CÁO</th>
              <th className="py-3.5 px-3">LÝ DO &amp; CHI TIẾT VI PHẠM</th>
              <th className="py-3.5 px-3 w-[135px]">BẰNG CHỨNG</th>
              <th className="py-3.5 px-3 w-[130px]">MỨC ĐỘ</th>
              <th className="py-3.5 pl-3 pr-5 text-right w-[210px]">HÀNH ĐỘNG XỬ LÝ</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F2EBE1]">
            {items.map((report) => {
              const isBusy = actingReportId === report.id;
              const isAmberAction = report.defaultSanction === 'TEMP_SUSPEND_7D';

              return (
                <tr key={report.id} className="hover:bg-[#FAF6F0]/55 transition-colors">
                  {/* Code & Submitted Time */}
                  <td className="py-4 pl-5 pr-3 align-middle">
                    <button
                      type="button"
                      onClick={() => onInspectEvidence(report)}
                      className="font-heading font-bold text-sm text-[#9E3D00] hover:underline cursor-pointer"
                    >
                      #{report.code}
                    </button>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#756A63]">
                      <Clock className="w-3.5 h-3.5 text-[#8C7A6B]" />
                      <span>{report.submittedAtLabel}</span>
                    </p>
                  </td>

                  {/* Target */}
                  <td className="py-4 px-3 align-middle">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onInspectEvidence(report)}
                        className="cursor-pointer shrink-0"
                        title="Xem chi tiết bằng chứng"
                      >
                        {renderTargetThumb(report)}
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onInspectEvidence(report)}
                          className="text-left font-heading font-bold text-sm text-[#2D241E] hover:text-[#9E3D00] line-clamp-1 cursor-pointer"
                          title={report.target.title}
                        >
                          {report.target.title}
                        </button>

                        {report.target.subWarning ? (
                          <p className="text-xs font-semibold text-[#D93829] mt-0.5">
                            {report.target.subWarning}
                          </p>
                        ) : (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5C4E45] font-medium">
                            <User className="w-3 h-3 text-[#8C7A6B]" />
                            <span>{report.target.accountHandle}</span>
                          </p>
                        )}

                        <p className="text-[11px] text-[#756A63] mt-0.5 truncate">
                          {report.target.studentInfo}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Reporter */}
                  <td className="py-4 px-3 align-middle">
                    <p className="text-xs sm:text-sm font-bold text-[#2D241E]">
                      {report.reporter.name}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#756A63]">
                      {renderReporterIcon(report)}
                      <span>{report.reporter.badgeLabel}</span>
                    </p>
                  </td>

                  {/* Reason & Details */}
                  <td className="py-4 px-3 align-middle">
                    <div className="flex items-center gap-1.5">
                      {renderReasonIcon(report)}
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          report.severity === 'CRITICAL'
                            ? 'text-[#D93829]'
                            : report.severity === 'WARNING'
                            ? 'text-[#B85A14]'
                            : 'text-[#2D241E]'
                        }`}
                      >
                        {report.reasonTitle}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C4E45] mt-1 line-clamp-2 leading-relaxed">
                      {report.summary}
                    </p>
                  </td>

                  {/* Evidence Chip (Opens Evidence Modal) */}
                  <td className="py-4 px-3 align-middle">
                    <button
                      type="button"
                      onClick={() => onInspectEvidence(report)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        report.hasImageEvidence
                          ? 'bg-[#FDF5EC] border-[#F3D9BE] text-[#9E3D00] hover:bg-[#F9E7D2]'
                          : 'bg-[#FAF6F0] border-[#EBE3D8] text-[#756A63] hover:bg-[#EFE7DC]'
                      }`}
                    >
                      {report.hasImageEvidence && (
                        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{report.evidenceLabel}</span>
                    </button>
                  </td>

                  {/* Severity */}
                  <td className="py-4 px-3 align-middle">{renderSeverityBadge(report)}</td>

                  {/* Actions */}
                  <td className="py-4 pl-3 pr-5 align-middle">
                    {activeStatus === 'PENDING' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onInspectEvidence(report)}
                          className={`px-3 py-1.5 rounded-lg text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${
                            isAmberAction
                              ? 'bg-[#B85A14] hover:bg-[#9E490E]'
                              : 'bg-[#C93022] hover:bg-[#AD261A]'
                          }`}
                        >
                          {report.primaryActionLabel}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onQuickDismiss(report)}
                          className="px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Bỏ qua
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => onInspectEvidence(report)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs font-bold text-[#2D241E] transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E824C]" />
                          Xem hồ sơ xử lý
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-3.5 bg-[#FAF6F0]/45 border-t border-[#EBE3D8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-[#756A63]">
          Hiển thị{' '}
          <span className="font-bold text-[#2D241E]">
            {startItem} - {endItem}
          </span>{' '}
          trên <span className="font-bold text-[#2D241E]">{total}</span> báo cáo{' '}
          {activeStatus === 'PENDING'
            ? 'đang chờ xử lý'
            : activeStatus === 'RESOLVED'
            ? 'đã xử lý gần đây'
            : 'đã bỏ qua / bác bỏ'}
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Trước
          </button>

          {pageNumbers.map((pageIndex) => {
            const isCurrent = pageIndex === page;
            return (
              <button
                key={pageIndex}
                type="button"
                onClick={() => onPageChange(pageIndex)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#B84312] text-white shadow-xs'
                    : 'bg-white border border-[#EBE3D8] text-[#5C4E45] hover:bg-[#FAF6F0]'
                }`}
              >
                {pageIndex + 1}
              </button>
            );
          })}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
};
