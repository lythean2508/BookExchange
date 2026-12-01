import { ApiImage } from '@/components/ui/ApiImage';
import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileWarning,
  Gavel,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Star,
  Terminal,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';

import {
  ADMIN_REPORT_QUICK_NOTES,
  ADMIN_REPORT_SANCTION_OPTIONS,
} from '@/mocks/data/mockAdminReports';

import {
  AdminReportEvidenceModalBodyProps,
  AdminReportEvidenceModalProps,
  AdminReportSanctionAction,
} from '../../types';

const AdminReportEvidenceModalBody: React.FC<AdminReportEvidenceModalBodyProps> = ({
  report,
  isSubmitting,
  onClose,
  onSubmitAction,
}) => {
  const [activeEvidenceIdx, setActiveEvidenceIdx] = useState(0);
  const [selectedSanction, setSelectedSanction] =
    useState<Exclude<AdminReportSanctionAction, 'DISMISS'>>(report.defaultSanction);
  const [note, setNote] = useState(report.resolution?.note || '');

  const activeEvidence = report.evidences[activeEvidenceIdx] || report.evidences[0];
  const isPending = report.status === 'PENDING';
  const isSlaUrgent =
    report.severity === 'CRITICAL' && report.elapsedMinutes <= report.slaLimitMinutes;
  const isSlaOverdue =
    report.severity === 'CRITICAL' && report.elapsedMinutes > report.slaLimitMinutes;

  return (
    <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl border border-[#E6DACD] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#EBE3D8] flex items-start justify-between gap-4 bg-white">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading font-bold text-lg sm:text-xl text-[#2D241E]">
              Hồ sơ bằng chứng &amp; Xử lý vi phạm #{report.code}
            </h2>

            {report.severity === 'CRITICAL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FDF1F1] border border-[#F5D0CD] text-[#D93829] text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D93829]" />
                Nghiêm trọng
              </span>
            )}
            {report.severity === 'WARNING' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF5E7] border border-[#F7DFB9] text-[#C26D1F] text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D35400]" />
                Cảnh báo
              </span>
            )}
            {report.severity === 'SPAM' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#EBE3D8] text-[#756A63] text-xs font-bold">
                Spam
              </span>
            )}

            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                report.status === 'PENDING'
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : report.status === 'RESOLVED'
                  ? 'bg-[#EAF7EF] text-[#1E824C]'
                  : 'bg-[#FAF6F0] text-[#756A63]'
              }`}
            >
              {report.status === 'PENDING'
                ? 'Chờ xử lý'
                : report.status === 'RESOLVED'
                ? 'Đã xử lý'
                : 'Đã bác bỏ'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#756A63]">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#8C7A6B]" />
              Báo cáo gửi {report.submittedAtLabel}
            </span>
            {report.severity === 'CRITICAL' && isPending && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold ${
                  isSlaOverdue
                    ? 'bg-[#FDF1F1] text-[#D93829]'
                    : isSlaUrgent
                    ? 'bg-[#FDF7F0] text-[#9E3D00]'
                    : ''
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {isSlaOverdue
                  ? `Quá hạn SLA (${report.elapsedMinutes}/${report.slaLimitMinutes} phút)`
                  : `SLA KTX: ${report.elapsedMinutes}/${report.slaLimitMinutes} phút`}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hồ sơ bằng chứng"
          className="w-9 h-9 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D8] text-[#5C4E45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN (7 cols): Evidence Viewer + Chat/Logs + Summary */}
          <div className="lg:col-span-7 space-y-4">
            {/* Reason Summary Banner */}
            <div className="rounded-2xl bg-[#FDF7F0] border border-[#F2DFCB] p-4 space-y-1.5">
              <div className="flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-[#D93829] shrink-0" />
                <p className="font-heading font-bold text-sm sm:text-base text-[#2D241E]">
                  {report.reasonTitle}
                </p>
              </div>
              <p className="text-xs sm:text-sm text-[#5C4E45] leading-relaxed">
                {report.summary}
              </p>
            </div>

            {/* Image Evidence Gallery OR System Log Evidence */}
            {report.evidences.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#756A63]">
                    Tệp bằng chứng đính kèm ({report.evidences.length})
                  </p>
                  {activeEvidence && (
                    <span className="text-xs text-[#8C7A6B]">
                      Ghi nhận: {activeEvidence.capturedAt}
                    </span>
                  )}
                </div>

                {activeEvidence && (
                  <div className="rounded-2xl overflow-hidden border border-[#EBE3D8] bg-[#FAF6F0]">
                    <div className="aspect-[16/10] w-full bg-[#2D241E]/5">
                      <ApiImage
                        src={activeEvidence.url}
                        alt={activeEvidence.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-4 py-3 bg-[#FAF6F0] border-t border-[#EBE3D8]">
                      <p className="text-xs font-bold text-[#9E3D00]">{activeEvidence.label}</p>
                      <p className="text-xs text-[#5C4E45] mt-0.5">{activeEvidence.caption}</p>
                    </div>
                  </div>
                )}

                {report.evidences.length > 1 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {report.evidences.map((ev, idx) => {
                      const isActive = idx === activeEvidenceIdx;
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setActiveEvidenceIdx(idx)}
                          className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                            isActive
                              ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                              : 'border-[#EBE3D8] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <ApiImage
                            src={ev.url}
                            alt={ev.label}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[10px] font-semibold px-1.5 py-0.5 truncate">
                            {ev.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FAF6F0]/75 border border-[#EBE3D8] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2D241E]">
                    <Terminal className="w-4 h-4 text-[#9E3D00]" />
                    Bằng chứng Log hệ thống Auto-detector
                  </span>
                  <span className="text-[11px] font-semibold text-[#756A63]">
                    Không có ảnh tải lên
                  </span>
                </div>

                <div className="space-y-2">
                  {report.systemLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl bg-white border border-[#EBE3D8] px-3.5 py-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#9E3D00]">{log.event}</span>
                        <span className="text-[#8C7A6B]">{log.timestamp}</span>
                      </div>
                      <p className="text-[#5C4E45]">{log.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Excerpt Evidence (if any) */}
            {report.chatExcerpts.length > 0 && (
              <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#756A63]">
                  <MessageSquareWarning className="w-4 h-4 text-[#D35400]" />
                  <span>Trích đoạn tin nhắn đối chất liên quan</span>
                </div>

                <div className="space-y-2">
                  {report.chatExcerpts.map((chat) => (
                    <div
                      key={chat.id}
                      className={`rounded-xl px-3.5 py-2.5 border text-xs space-y-1 ${
                        chat.isFlagged
                          ? 'bg-[#FDF1F1] border-[#F5D0CD]'
                          : 'bg-white border-[#EBE3D8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-bold ${
                            chat.isAccused ? 'text-[#D93829]' : 'text-[#1E824C]'
                          }`}
                        >
                          {chat.sender}
                        </span>
                        <span className="text-[#8C7A6B]">{chat.timestamp}</span>
                      </div>
                      <p className="text-[#2D241E] leading-relaxed">{chat.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5 cols): Accused Target + Reporter + Enforcement Actions */}
          <div className="lg:col-span-5 space-y-4">
            {/* Target Profile Card */}
            <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7A6B]">
                ĐỐI TƯỢNG BỊ BÁO CÁO
              </p>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading font-bold text-base text-[#2D241E]">
                    {report.target.accountHandle}
                  </p>
                  <p className="text-xs text-[#756A63] mt-0.5">{report.target.studentInfo}</p>
                </div>

                {report.target.isVerifiedStudent ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF7EF] text-[#1E824C] text-[11px] font-bold shrink-0">
                    <UserCheck className="w-3.5 h-3.5" />
                    Đã xác minh .edu.vn
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF1F1] text-[#D93829] text-[11px] font-bold shrink-0">
                    <UserX className="w-3.5 h-3.5" />
                    Chưa xác minh SV
                  </span>
                )}
              </div>

              <div className="pt-2.5 border-t border-[#EBE3D8] space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#756A63]">Bài / Tài khoản:</span>
                  <span className="font-semibold text-[#2D241E] text-right line-clamp-1">
                    {report.target.postCode
                      ? `${report.target.postCode} • ${report.target.title}`
                      : report.target.title}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#756A63]">Điểm tín nhiệm hiện tại:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#D35400]">
                    <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                    {report.target.trustScore.toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#756A63]">Tiền sử vi phạm:</span>
                  <span
                    className={`font-bold ${
                      report.target.priorViolations > 0 ? 'text-[#D93829]' : 'text-[#1E824C]'
                    }`}
                  >
                    {report.target.priorViolations} lần trước đó
                  </span>
                </div>
              </div>
            </div>

            {/* Reporter Card */}
            <div className="rounded-2xl bg-white border border-[#EBE3D8] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BadgeCheck className="w-5 h-5 text-[#1E824C] shrink-0" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7A6B]">
                    NGƯỜI / HỆ THỐNG BÁO CÁO
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2D241E]">
                    {report.reporter.name}{' '}
                    <span className="font-normal text-[#756A63]">
                      ({report.reporter.badgeLabel})
                    </span>
                  </p>
                </div>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#1E824C]" />
            </div>

            {/* Sanction Selector OR Recorded Resolution */}
            {isPending ? (
              <div className="rounded-2xl bg-white border border-[#EBE3D8] p-4 space-y-3.5">
                <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#2D241E]">
                  <Gavel className="w-4 h-4 text-[#9E3D00]" />
                  <span>Chọn biện pháp xử lý vi phạm:</span>
                </div>

                <div className="space-y-2">
                  {ADMIN_REPORT_SANCTION_OPTIONS.map((option) => {
                    const isSelected = selectedSanction === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setSelectedSanction(option.value)}
                        className={`w-full text-left rounded-xl p-3 border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FDF5EC] border-[#D35400] ring-1 ring-[#D35400]/20'
                            : 'bg-[#FAF6F0]/50 border-[#EBE3D8] hover:border-[#D7C4B0]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[#2D241E]">
                            {option.label}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'border-[#D35400] bg-[#D35400]'
                                : 'border-[#C8B9AA] bg-white'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#756A63] mt-0.5 leading-relaxed">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Quick note chips */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#756A63]">
                    Mẫu ghi chú nhanh (bấm để chèn):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ADMIN_REPORT_QUICK_NOTES.map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setNote(quick)}
                        className="px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-[11px] font-medium text-[#5C4E45] transition-colors cursor-pointer"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#5C4E45]">
                    Ghi chú quyết định gửi các bên liên quan:
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Nhập kết luận xác minh và thông báo gửi tới sinh viên..."
                    className="w-full rounded-xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-3 text-xs sm:text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] resize-none"
                  />
                </div>
              </div>
            ) : (
              report.resolution && (
                <div className="rounded-2xl bg-[#EAF7EF]/75 border border-[#CBEAD7] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[#1E824C] font-heading font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Kết quả đã xử lý: {report.resolution.actionLabel}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#2D241E] leading-relaxed">
                    {report.resolution.note}
                  </p>
                  <p className="text-[11px] text-[#2E6B49] font-medium">
                    Xử lý bởi {report.resolution.handledBy} • {report.resolution.handledAtLabel}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#EBE3D8] bg-white flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs sm:text-sm font-semibold text-[#5C4E45] transition-colors cursor-pointer"
        >
          Đóng cửa sổ
        </button>

        {isPending && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onSubmitAction(report, 'DISMISS', note)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm font-bold text-[#5C4E45] transition-colors cursor-pointer disabled:opacity-50"
            >
              Bỏ qua / Bác bỏ báo cáo
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onSubmitAction(report, selectedSanction, note)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C93022] hover:bg-[#AD261A] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <AlertTriangle className="w-4 h-4" />
              {isSubmitting ? 'Đang xử lý...' : 'Xác nhận xử lý vi phạm'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminReportEvidenceModal: React.FC<AdminReportEvidenceModalProps> = ({
  report,
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmitAction,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !report) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Bằng chứng vi phạm ${report.code}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <AdminReportEvidenceModalBody
        key={report.id}
        report={report}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onSubmitAction={onSubmitAction}
      />
    </div>
  );
};
