import React from 'react';
import {
  Check,
  CheckCircle2,
  Lightbulb,
  PlusCircle,
  ThumbsUp,
  User,
  X,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminSuggestionTableProps } from '../../types';

export const AdminSuggestionTable: React.FC<AdminSuggestionTableProps> = ({
  items,
  isLoading,
  mutatingId,
  onApproveAndPrefill,
  onQuickApprove,
  onReject,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 space-y-3 ${className}`}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Chưa có đề xuất nào từ sinh viên"
        description="Khi sinh viên gửi yêu cầu bổ sung mã môn học hoặc nhóm đồ dùng mới, đề xuất sẽ hiển thị tại đây."
        className={className}
      />
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Info Banner */}
      <div className="rounded-2xl bg-[#FDF7F0] border border-[#F2DFCB] p-4 flex items-start sm:items-center gap-3">
        <span className="w-9 h-9 rounded-full bg-[#F9EAE0] border border-[#F2D3C2] flex items-center justify-center shrink-0">
          <Lightbulb className="w-4 h-4 text-[#9E3D00]" />
        </span>
        <p className="text-xs sm:text-sm text-[#5C4E45] leading-relaxed">
          <strong className="text-[#2D241E]">Đề xuất cộng đồng sinh viên:</strong>{' '}
          Các mã học phần hoặc nhóm đồ dùng mới do sinh viên đề xuất khi không tìm thấy trong lúc đăng bài. Bạn có thể{' '}
          <strong className="text-[#9E3D00]">Duyệt &amp; Mở form tạo</strong> để điền sẵn thông tin và phát hành ngay lên sàn.
        </p>
      </div>

      {/* Suggestion Cards List */}
      <div className="space-y-3">
        {items.map((sug) => {
          const isPending = sug.status === 'PENDING';
          const isBusy = mutatingId === sug.id;

          return (
            <div
              key={sug.id}
              className="bg-white rounded-2xl border border-[#EBE3D8] p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-[#D7C4B0] transition-colors"
            >
              {/* Left Info */}
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      sug.kind === 'SUBJECT'
                        ? 'bg-[#F8EAE0] text-[#9E3D00]'
                        : 'bg-[#EAF7EF] text-[#1E824C]'
                    }`}
                  >
                    {sug.kind === 'SUBJECT' ? 'Mã học phần mới' : 'Nhóm đồ dùng mới'}
                  </span>

                  {sug.proposedCode && (
                    <span className="px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#EBE3D8] text-xs font-extrabold text-[#2D241E]">
                      {sug.proposedCode}
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF5EC] text-[#9E3D00] text-[11px] font-bold">
                    <ThumbsUp className="w-3 h-3" />
                    {sug.votesCount} sinh viên đồng thuận
                  </span>

                  <span className="text-xs text-[#8C7A6B]">• {sug.submittedAtLabel}</span>
                </div>

                <h3 className="font-heading font-bold text-base text-[#2D241E]">
                  {sug.proposedName}
                </h3>

                <p className="text-xs sm:text-sm text-[#5C4E45] leading-relaxed">
                  {sug.reason}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#756A63] pt-0.5">
                  <span className="inline-flex items-center gap-1 font-medium text-[#2D241E]">
                    <User className="w-3.5 h-3.5 text-[#9E3D00]" />
                    {sug.studentName} (MSSV: {sug.studentCode})
                  </span>
                  <span>• {sug.dormLabel}</span>
                  <span>
                    • Thuộc:{' '}
                    <strong className="text-[#5C4E45]">{sug.departmentOrParent}</strong>
                  </span>
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isPending ? (
                  <>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onApproveAndPrefill(sug)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8C3B0C] hover:bg-[#753009] text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Duyệt &amp; Mở form tạo
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onQuickApprove(sug)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#EAF7EF] hover:bg-[#D5EFE0] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Duyệt nhanh
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onReject(sug)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FDF1F1] hover:bg-[#FCE1DF] border border-[#F5D0CD] text-[#D93829] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      Từ chối
                    </button>
                  </>
                ) : sug.status === 'APPROVED' ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF7EF] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã tiếp nhận &amp; phát hành
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFECE8] text-[#756A63] text-xs font-bold">
                    <X className="w-4 h-4" />
                    Đã từ chối đề xuất
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
