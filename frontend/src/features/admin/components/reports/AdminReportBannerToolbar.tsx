import React from 'react';
import { RefreshCw, Search, ShieldAlert, X } from 'lucide-react';

import {
  AdminReportBannerToolbarProps,
  AdminReportReasonCode,
  AdminReportStatus,
} from '../../types';

export const AdminReportBannerToolbar: React.FC<AdminReportBannerToolbarProps> = ({
  pendingCount,
  avgResponseMinutes,
  filter,
  statusCounts,
  isRefreshing = false,
  onStatusChange,
  onSearchChange,
  onReasonChange,
  onRefresh,
  className = '',
}) => {
  const statusTabs: Array<{
    key: AdminReportStatus;
    label: string;
    count: number;
  }> = [
    { key: 'PENDING', label: 'Chưa xử lý', count: statusCounts.PENDING },
    { key: 'RESOLVED', label: 'Đã xử lý', count: statusCounts.RESOLVED },
    { key: 'DISMISSED', label: 'Đã bỏ qua / Bác bỏ', count: statusCounts.DISMISSED },
  ];

  return (
    <section className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#2D241E]">
              Quản lý báo cáo vi phạm
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FDF1F1] border border-[#F5D0CD] text-[#D93829] text-xs font-bold">
              {pendingCount} mới
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#756A63] mt-1">
            {pendingCount} báo cáo chưa xử lý từ sinh viên • Ưu tiên ngăn chặn lừa đảo và giữ an toàn KTX
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45]">
            <span className="w-2 h-2 rounded-full bg-[#1E824C]" />
            <span>
              Giám sát KTX:{' '}
              <strong className="text-[#1E824C]">Đang kích hoạt</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#EBE3D8] text-xs font-bold text-[#2D241E] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#756A63] ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* SLA Banner */}
      <div className="rounded-2xl bg-[#FDF7F0] border border-[#F2DFCB] px-4 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F9EAE0] border border-[#F2D3C2] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4 text-[#9E3D00]" />
          </div>
          <p className="text-xs sm:text-sm text-[#5C4E45] leading-relaxed">
            <strong className="text-[#2D241E]">Quy chuẩn SLA Ký Túc Xá:</strong>{' '}
            Các báo cáo mức{' '}
            <span className="font-bold text-[#D93829]">Nghiêm trọng</span>{' '}
            (Lừa cọc, Gian lận danh tính sinh viên) cần được xử lý trong vòng tối đa{' '}
            <span className="underline font-bold text-[#2D241E]">30 phút</span>{' '}
            để bảo vệ sinh viên và duy trì uy tín sàn trao đổi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C7A6B]">
            THỜI GIAN PHẢN HỒI TB:
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#EBE3D8] text-xs font-bold text-[#2D241E] shadow-2xs">
            {avgResponseMinutes} phút
          </span>
        </div>
      </div>

      {/* Tabs + Search & Dropdown Bar */}
      <div className="bg-white rounded-2xl border border-[#EBE3D8] p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {statusTabs.map((tab) => {
            const isActive = filter.status === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusChange(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#B84312] text-white shadow-xs'
                    : 'bg-[#FAF6F0]/70 text-[#5C4E45] hover:bg-[#F3ECE2]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                    isActive
                      ? 'bg-[#D96B3E] text-white'
                      : 'bg-white border border-[#EBE3D8] text-[#756A63]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Reason Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative min-w-[240px] sm:w-[270px]">
            <Search className="w-4 h-4 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm theo mã tin, sinh viên, MSSV..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#FAF6F0]/80 border border-[#EBE3D8] text-xs sm:text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
            />
            {filter.search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7A6B] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={filter.reasonCode}
            onChange={(e) => onReasonChange(e.target.value as AdminReportReasonCode)}
            className="h-9 px-3 rounded-xl bg-white border border-[#EBE3D8] text-xs font-semibold text-[#2D241E] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] cursor-pointer"
          >
            <option value="ALL">Tất cả lý do vi phạm</option>
            <option value="MOMO_DEPOSIT">Lừa cọc / Chuyển khoản trước</option>
            <option value="WRONG_DESCRIPTION">Hàng không đúng mô tả</option>
            <option value="SPAM">Spam bài viết hàng loạt</option>
            <option value="UNSAFE_MEETUP">Hẹn ngoài khuôn viên vắng vẻ</option>
            <option value="RESTRICTED_DOCS">Tài liệu cấm chia sẻ</option>
          </select>
        </div>
      </div>
    </section>
  );
};
