import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Eye,
  Lock,
  Mail,
  MapPinOff,
  MoreVertical,
  RefreshCw,
  ShieldAlert,
  Star,
  Unlock,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminUserItem, AdminUserTableProps } from '../../types';

const AVATAR_TONE_CLASSES: Record<AdminUserItem['avatarTone'], string> = {
  emerald: 'bg-[#D6F5E3] text-[#1E824C]',
  peach: 'bg-[#FCE3D2] text-[#9E3D00]',
  slate: 'bg-[#EAE4DC] text-[#4E4239]',
  amber: 'bg-[#F8E5C8] text-[#8C5214]',
  danger: 'bg-[#FDF1F1] text-[#D93829] border border-[#F5D0CD]',
};

const renderStatusPill = (status: AdminUserItem['status']) => {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF7EF] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Đã xác minh SV
      </span>
    );
  }

  if (status === 'UNVERIFIED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF5EC] border border-[#F3D9BE] text-[#9E3D00] text-xs font-bold">
        <Mail className="w-3.5 h-3.5" />
        Chưa xác thực email
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF1F1] border border-[#F5D0CD] text-[#D93829] text-xs font-bold">
      <Lock className="w-3.5 h-3.5" />
      Bị tạm khóa
    </span>
  );
};

export const AdminUserTable: React.FC<AdminUserTableProps> = ({
  items,
  page,
  size,
  total,
  totalPages,
  totalAccountsLabel,
  isLoading,
  isError,
  actingUserId,
  onInspectUser,
  onUserAction,
  onPageChange,
  onRetry,
  className = '',
}) => {
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);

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
          Không thể tải danh sách người dùng sinh viên
        </p>
        <p className="text-sm text-[#756A63]">Vui lòng thử làm mới dữ liệu.</p>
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
        title="Không tìm thấy sinh viên phù hợp"
        description="Không có tài khoản sinh viên nào khớp với từ khóa hoặc bộ lọc hiện tại."
        className={className}
      />
    );
  }

  const startItem = total === 0 ? 0 : page * size + 1;
  const endItem = Math.min((page + 1) * size, total);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index);

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EBE3D8] shadow-xs overflow-visible ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse">
          <thead>
            <tr className="bg-[#FAF6F0]/90 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
              <th className="py-3.5 pl-5 pr-3">SINH VIÊN &amp; MSSV</th>
              <th className="py-3.5 px-3 w-[210px]">KHOA &amp; ĐỊA ĐIỂM KTX</th>
              <th className="py-3.5 px-3 w-[205px]">ĐIỂM UY TÍN</th>
              <th className="py-3.5 px-3 w-[195px]">HOẠT ĐỘNG GIAO DỊCH</th>
              <th className="py-3.5 px-3 w-[175px]">TRẠNG THÁI</th>
              <th className="py-3.5 pl-3 pr-5 text-right w-[185px]">HÀNH ĐỘNG QUẢN LÝ</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F2EBE1]">
            {items.map((user) => {
              const isBusy = actingUserId === user.id;
              const isMenuOpen = openMenuUserId === user.id;

              return (
                <tr key={user.id} className="hover:bg-[#FAF6F0]/55 transition-colors">
                  {/* Student Avatar & Name */}
                  <td className="py-4 pl-5 pr-3 align-middle">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onInspectUser(user)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-heading font-bold text-xs shrink-0 cursor-pointer ${
                          AVATAR_TONE_CLASSES[user.avatarTone]
                        }`}
                      >
                        {user.avatarTone === 'danger' ? (
                          <AlertTriangle className="w-4 h-4 text-[#D93829]" />
                        ) : (
                          user.initials
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectUser(user)}
                            className={`font-heading font-bold text-sm hover:underline cursor-pointer truncate ${
                              user.status === 'SUSPENDED' && user.isExternalAccount
                                ? 'text-[#D93829]'
                                : 'text-[#2D241E] hover:text-[#9E3D00]'
                            }`}
                          >
                            {user.fullName}
                          </button>
                          {user.isExternalAccount && (
                            <ShieldAlert className="w-3.5 h-3.5 text-[#D93829] shrink-0" />
                          )}
                        </div>

                        {user.studentCode ? (
                          <p className="text-xs text-[#756A63] mt-0.5 truncate">
                            MSSV: {user.studentCode} • {user.email}
                          </p>
                        ) : (
                          <p className="text-xs text-[#D93829] mt-0.5 truncate">
                            Email: {user.email} (Không có MSSV)
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Faculty & Dorm */}
                  <td className="py-4 px-3 align-middle">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                        user.isExternalAccount
                          ? 'bg-[#FDF1F1] border-[#F5D0CD] text-[#D93829]'
                          : 'bg-[#FAF6F0] border-[#EBE3D8] text-[#9E3D00]'
                      }`}
                    >
                      {user.facultyLabel}
                    </span>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#5C4E45]">
                      {user.isExternalAccount ? (
                        <MapPinOff className="w-3.5 h-3.5 text-[#9C8D82] shrink-0" />
                      ) : (
                        <Building2 className="w-3.5 h-3.5 text-[#8C7A6B] shrink-0" />
                      )}
                      <span className="truncate">{user.dormLocation}</span>
                    </p>
                  </td>

                  {/* Trust Score */}
                  <td className="py-4 px-3 align-middle">
                    {user.trustScore === null ? (
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-[#FAF6F0] border border-[#EBE3D8] text-[9px] font-bold text-[#756A63]">
                            NEW
                          </span>
                          <span className="text-xs font-bold text-[#756A63]">Mới</span>
                        </div>
                        <p className="text-xs text-[#8C7A6B] mt-0.5">{user.trustSummary}</p>
                      </div>
                    ) : user.violationReportsCount >= 3 || user.status === 'SUSPENDED' ? (
                      <div>
                        <p className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#D93829]">
                          <Star className="w-3.5 h-3.5 fill-[#D93829] text-[#D93829]" />
                          {user.trustScore.toFixed(1)}
                        </p>
                        <p className="text-xs font-medium text-[#D93829] mt-0.5">
                          {user.trustSummary}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#2D241E]">
                          <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                          {user.trustScore.toFixed(1)}
                        </p>
                        <p className="text-xs font-medium text-[#1E824C] mt-0.5">
                          {user.trustSummary}
                        </p>
                      </div>
                    )}
                  </td>

                  {/* Trading Activity */}
                  <td className="py-4 px-3 align-middle">
                    <p
                      className={`text-xs sm:text-sm font-bold ${
                        user.activityPrimaryTone === 'danger'
                          ? 'text-[#D93829]'
                          : user.activityPrimaryTone === 'amber'
                          ? 'text-[#9E3D00]'
                          : 'text-[#2D241E]'
                      }`}
                    >
                      {user.activityPrimaryText}
                    </p>
                    <p className="text-xs text-[#756A63] mt-0.5">{user.activitySecondaryText}</p>
                  </td>

                  {/* Status Pill */}
                  <td className="py-4 px-3 align-middle">{renderStatusPill(user.status)}</td>

                  {/* Actions */}
                  <td className="py-4 pl-3 pr-5 align-middle">
                    <div className="relative flex items-center justify-end gap-2">
                      {user.status === 'SUSPENDED' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onUserAction(user, 'UNSUSPEND')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF7EF] hover:bg-[#D5EFE0] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          Mở khóa
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onInspectUser(user)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF6F0] border border-[#EBE3D8] text-[#2D241E] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#756A63]" />
                          Xem hồ sơ
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setOpenMenuUserId(isMenuOpen ? null : user.id)}
                        aria-label={`Tùy chọn tài khoản ${user.fullName}`}
                        className="w-8 h-8 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] flex items-center justify-center text-[#5C4E45] cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div
                          onMouseLeave={() => setOpenMenuUserId(null)}
                          className="absolute right-0 top-10 z-20 w-52 rounded-xl bg-white border border-[#E6DACD] shadow-lg py-1.5 text-left"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuUserId(null);
                              onInspectUser(user);
                            }}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-[#2D241E] hover:bg-[#FAF6F0] text-left cursor-pointer"
                          >
                            Xem chi tiết hồ sơ
                          </button>

                          {user.status === 'UNVERIFIED' && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuUserId(null);
                                onUserAction(user, 'VERIFY_MANUAL');
                              }}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#1E824C] hover:bg-[#EAF7EF]/60 text-left cursor-pointer"
                            >
                              Xác minh SV thủ công
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuUserId(null);
                              onUserAction(user, 'WARN');
                            }}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-[#9E3D00] hover:bg-[#FDF5EC] text-left cursor-pointer"
                          >
                            Gửi cảnh cáo (-0.3★)
                          </button>

                          {user.status === 'SUSPENDED' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuUserId(null);
                                onUserAction(user, 'UNSUSPEND');
                              }}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#1E824C] hover:bg-[#EAF7EF]/60 text-left cursor-pointer"
                            >
                              Mở khóa tài khoản
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuUserId(null);
                                onUserAction(user, 'SUSPEND');
                              }}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#D93829] hover:bg-[#FDF1F1] text-left cursor-pointer"
                            >
                              Tạm khóa tài khoản
                            </button>
                          )}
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
          <span className="font-bold text-[#2D241E]">
            {totalAccountsLabel.toLocaleString('en-US')}
          </span>{' '}
          tài khoản sinh viên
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

          {pageNumbers.map((pageIndex) => {
            const isCurrent = pageIndex === page;
            return (
              <button
                key={pageIndex}
                type="button"
                onClick={() => onPageChange(pageIndex)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#8C3B0C] text-white shadow-xs'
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
            Trang sau
          </button>
        </div>
      </div>
    </div>
  );
};
