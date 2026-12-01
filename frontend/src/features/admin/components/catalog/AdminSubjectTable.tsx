import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  MoreVertical,
  RefreshCw,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminSubjectTableProps } from '../../types';

export const AdminSubjectTable: React.FC<AdminSubjectTableProps> = ({
  items,
  page,
  size,
  total,
  totalDisplayLabel,
  totalPages,
  isLoading,
  isError,
  mutatingId,
  onEditSubject,
  onToggleStatus,
  onNavigatePostsByCourse,
  onPageChange,
  onRetry,
  className = '',
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 space-y-3 ${className}`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`bg-white rounded-2xl border border-[#F5D0CD] p-8 text-center space-y-3 ${className}`}>
        <AlertCircle className="w-8 h-8 text-[#D93829] mx-auto" />
        <p className="font-heading font-bold text-[#2D241E]">
          Không thể tải danh sách mã học phần
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8C3B0C] text-white text-sm font-semibold cursor-pointer"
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
        title="Không tìm thấy mã học phần phù hợp"
        description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc khoa/trạng thái để xem thêm."
        className={className}
      />
    );
  }

  const startItem = total === 0 ? 0 : page * size + 1;
  const endItem = Math.min((page + 1) * size, total);

  const visiblePages: Array<number | 'dots'> = [];
  if (totalPages <= 5) {
    for (let i = 0; i < totalPages; i += 1) visiblePages.push(i);
  } else {
    visiblePages.push(0);
    if (page > 2) visiblePages.push('dots');
    const midStart = Math.max(1, page - 1);
    const midEnd = Math.min(totalPages - 2, page + 1);
    for (let i = midStart; i <= midEnd; i += 1) visiblePages.push(i);
    if (page < totalPages - 3) visiblePages.push('dots');
    visiblePages.push(totalPages - 1);
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EBE3D8] shadow-xs overflow-visible ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse">
          <thead>
            <tr className="bg-[#FAF6F0]/90 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
              <th className="py-3.5 pl-5 pr-3 w-[110px]">MÃ MÔN</th>
              <th className="py-3.5 px-3">TÊN HỌC PHẦN &amp; ĐỀ CƯƠNG</th>
              <th className="py-3.5 px-3 w-[250px]">KHOA / BỘ MÔN QUẢN LÝ</th>
              <th className="py-3.5 px-3 w-[145px]">TIN TRAO ĐỔI</th>
              <th className="py-3.5 px-3 w-[145px]">TRẠNG THÁI</th>
              <th className="py-3.5 pl-3 pr-5 text-right w-[145px]">HÀNH ĐỘNG</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F2EBE1]">
            {items.map((subj) => {
              const isHidden = subj.status === 'HIDDEN';
              const isBusy = mutatingId === subj.id;
              const isMenuOpen = openMenuId === subj.id;

              return (
                <tr key={subj.id} className="hover:bg-[#FAF6F0]/55 transition-colors">
                  {/* Course Code Pill */}
                  <td className="py-4 pl-5 pr-3 align-middle">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold tracking-wide ${
                        isHidden
                          ? 'bg-[#EFEAE3] text-[#8C7A6B]'
                          : 'bg-[#F8EAE0] text-[#9E3D00]'
                      }`}
                    >
                      {subj.code}
                    </span>
                  </td>

                  {/* Course Name & Syllabus */}
                  <td className="py-4 px-3 align-middle">
                    <button
                      type="button"
                      onClick={() => onEditSubject(subj)}
                      className="text-left font-heading font-bold text-sm text-[#2D241E] hover:text-[#9E3D00] transition-colors cursor-pointer"
                    >
                      {subj.name}
                    </button>
                    <p className="text-xs text-[#756A63] mt-0.5 line-clamp-1">
                      {subj.syllabusSummary}
                    </p>
                  </td>

                  {/* Department */}
                  <td className="py-4 px-3 align-middle">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#EBE3D8] text-xs font-medium text-[#5C4E45]">
                      {subj.departmentName}
                    </span>
                  </td>

                  {/* Active Posts Count */}
                  <td className="py-4 px-3 align-middle">
                    {subj.activePostsCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => onNavigatePostsByCourse(subj.code)}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#9E3D00] hover:underline cursor-pointer"
                      >
                        <span>{subj.activePostsCount} tin đăng</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-xs sm:text-sm text-[#8C7A6B]">0 tin đăng</span>
                    )}
                  </td>

                  {/* Status Pill */}
                  <td className="py-4 px-3 align-middle">
                    {isHidden ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE8] text-[#756A63] text-xs font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#9C8D82]" />
                        Tạm ẩn
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF7EF] text-[#1E824C] text-xs font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
                        Đang áp dụng
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-4 pl-3 pr-5 align-middle">
                    <div className="relative flex items-center justify-end gap-2">
                      {isHidden ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onToggleStatus(subj)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#9EF0B8] hover:bg-[#82E6A2] text-[#0F5132] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Kích hoạt
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEditSubject(subj)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs font-bold text-[#2D241E] transition-colors cursor-pointer"
                        >
                          Chỉnh sửa
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setOpenMenuId(isMenuOpen ? null : subj.id)}
                        aria-label={`Tùy chọn môn ${subj.code}`}
                        className="w-7 h-7 rounded-lg hover:bg-[#FAF6F0] flex items-center justify-center text-[#756A63] cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div
                          onMouseLeave={() => setOpenMenuId(null)}
                          className="absolute right-0 top-9 z-20 w-44 rounded-xl bg-white border border-[#E6DACD] shadow-lg py-1.5 text-left"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEditSubject(subj);
                            }}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-[#2D241E] hover:bg-[#FAF6F0] text-left cursor-pointer"
                          >
                            Chỉnh sửa thông tin
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onToggleStatus(subj);
                            }}
                            className={`w-full px-3.5 py-2 text-xs font-semibold text-left cursor-pointer ${
                              isHidden
                                ? 'text-[#1E824C] hover:bg-[#EAF7EF]/60'
                                : 'text-[#D93829] hover:bg-[#FDF1F1]'
                            }`}
                          >
                            {isHidden ? 'Kích hoạt áp dụng' : 'Tạm ẩn mã môn'}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-3.5 bg-[#FAF6F0]/45 border-t border-[#EBE3D8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-b-2xl">
        <p className="text-xs text-[#756A63]">
          Hiển thị{' '}
          <span className="font-bold text-[#2D241E]">
            {startItem} - {endItem}
          </span>{' '}
          trên tổng số{' '}
          <span className="font-bold text-[#2D241E]">{totalDisplayLabel}</span> mã môn học
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Trang trước
          </button>

          {visiblePages.map((entry, idx) => {
            if (entry === 'dots') {
              return (
                <span
                  key={`dots-${idx}`}
                  className="px-2 text-xs font-bold text-[#8C7A6B]"
                >
                  ...
                </span>
              );
            }
            const isCurrent = entry === page;
            return (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#8C3B0C] text-white shadow-xs'
                    : 'bg-white border border-[#EBE3D8] text-[#5C4E45] hover:bg-[#FAF6F0]'
                }`}
              >
                {entry + 1}
              </button>
            );
          })}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  );
};
