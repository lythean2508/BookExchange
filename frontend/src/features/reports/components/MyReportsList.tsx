import React from 'react';
import { ApiImage } from '@/components/ui/ApiImage';
import { Link } from 'react-router-dom';
import {
  Flag,
  Clock,
  SearchCheck,
  CheckCircle2,
  XCircle,
  Package,
  User,
  MessageSquareWarning,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { BackendReportReason, BackendReportStatus } from '@/types/api';
import { MyReportsListProps, MyReportStatusTab } from '../types';

const STATUS_TABS: Array<{ id: MyReportStatusTab; label: string }> = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'OPEN', label: 'Chờ tiếp nhận' },
  { id: 'IN_REVIEW', label: 'Đang xác minh' },
  { id: 'RESOLVED', label: 'Đã xử lý' },
  { id: 'DISMISSED', label: 'Đã đóng / Từ chối' },
];

const STATUS_CONFIG: Record<
  BackendReportStatus,
  {
    label: string;
    badgeClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  OPEN: {
    label: 'Chờ tiếp nhận',
    badgeClass: 'bg-[#FFF5E6] text-[#B95000] border-[#F6D399]',
    Icon: Clock,
  },
  IN_REVIEW: {
    label: 'Đang xác minh',
    badgeClass: 'bg-[#EBF4FF] text-[#1D5FA7] border-[#BDD7F8]',
    Icon: SearchCheck,
  },
  RESOLVED: {
    label: 'Đã xử lý',
    badgeClass: 'bg-[#E8F5E9] text-[#006D3B] border-[#B6E2C6]',
    Icon: CheckCircle2,
  },
  DISMISSED: {
    label: 'Đã đóng',
    badgeClass: 'bg-[#F3E9DD] text-[#756A63] border-[#E6DACD]',
    Icon: XCircle,
  },
};

const REASON_LABELS: Record<BackendReportReason, string> = {
  FRAUD: 'Lừa đảo / Yêu cầu cọc',
  NO_SHOW: 'Bùng kèo / Không đến hẹn',
  SPAM: 'Spam / Giả mạo sinh viên',
  COPYRIGHT: 'Hàng cấm / Vi phạm bản quyền',
  INAPPROPRIATE: 'Sai mô tả / Hành vi khiếm nhã',
  OTHER: 'Lý do khác',
};

const formatDateTime = (isoString: string) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const MyReportsList: React.FC<MyReportsListProps> = ({
  reports,
  isLoading,
  isError,
  activeStatus,
  onStatusChange,
  onRetry,
  page,
  totalPages,
  onPageChange,
}) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Header & Filter Tabs */}
      <div className="bg-white rounded-[14px] border border-[#E6DACD] p-5 shadow-[0px_2px_8px_rgba(45,36,30,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-heading font-bold text-[20px] text-[#221A14] flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#C0392B]" />
              <span>Báo cáo vi phạm đã gửi</span>
            </h1>
            <p className="text-[13px] text-[#756A63] mt-1">
              Theo dõi trạng thái xử lý và phản hồi từ Ban Quản Trị cho các báo cáo bạn đã gửi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#EFE6DC]">
          {STATUS_TABS.map((tab) => {
            const isActive = activeStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onStatusChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#D35400] text-white shadow-xs'
                    : 'bg-[#FAF6F0] text-[#756A63] hover:text-[#221A14] hover:bg-[#F3E9DD]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white rounded-[14px] border border-[#E6DACD] p-5 animate-pulse space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-48 bg-[#EFE6DC] rounded" />
                <div className="h-6 w-28 bg-[#EFE6DC] rounded-full" />
              </div>
              <div className="h-3 w-full bg-[#FAF6F0] rounded" />
              <div className="h-3 w-2/3 bg-[#FAF6F0] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <div className="bg-white rounded-[14px] border border-[#F5C6CB] p-8 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#FBECEB] flex items-center justify-center">
            <MessageSquareWarning className="w-6 h-6 text-[#C0392B]" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-[15px] text-[#221A14]">
              Không thể tải danh sách báo cáo
            </h3>
            <p className="text-[13px] text-[#756A63] mt-1">
              Đã xảy ra sự cố kết nối máy chủ. Vui lòng thử lại sau ít phút.
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-[13px] font-semibold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && reports.length === 0 && (
        <div className="bg-white rounded-[14px] border border-[#E6DACD] p-10 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#EFE6DC] flex items-center justify-center">
            <Flag className="w-6 h-6 text-[#9E928A]" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-[16px] text-[#221A14]">
              Chưa có báo cáo nào
            </h3>
            <p className="text-[13px] text-[#756A63] mt-1 max-w-md">
              {activeStatus === 'ALL'
                ? 'Bạn chưa gửi báo cáo vi phạm nào. Khi gặp tin đăng hoặc tài khoản đáng ngờ, hãy nhấn "Báo cáo" để bảo vệ cộng đồng.'
                : 'Không có báo cáo nào thuộc trạng thái đang chọn.'}
            </p>
          </div>
          <Link
            to={ROUTES.POSTS.LIST}
            className="mt-1 px-4 py-2 rounded-xl bg-[#FDF3E1] hover:bg-[#F3E9DD] text-[#9E3D00] text-[13px] font-semibold transition-colors"
          >
            Khám phá tin đăng
          </Link>
        </div>
      )}

      {/* Report List */}
      {!isLoading && !isError && reports.length > 0 && (
        <div className="space-y-3">
          {reports.map((report) => {
            const statusInfo = STATUS_CONFIG[report.status] || STATUS_CONFIG.OPEN;
            const StatusIcon = statusInfo.Icon;
            const targetLink =
              report.targetType === 'ITEM'
                ? ROUTES.POSTS.DETAIL(report.targetId)
                : ROUTES.PROFILE.USER(report.targetId);

            return (
              <article
                key={report.reportId}
                className="bg-white rounded-[14px] border border-[#E6DACD] p-5 shadow-[0px_2px_8px_rgba(45,36,30,0.03)] hover:border-[#D35400]/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        report.targetType === 'ITEM'
                          ? 'bg-[#FDF3E1] text-[#9E3D00]'
                          : 'bg-[#EBF4FF] text-[#1D5FA7]'
                      }`}
                    >
                      {report.targetType === 'ITEM' ? (
                        <Package className="w-4 h-4" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-[#FAF6F0] text-[#756A63] border border-[#EFE6DC]">
                          {report.targetType === 'ITEM' ? 'Tin đăng' : 'Tài khoản'} #{report.targetId}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FBECEB] text-[#C0392B]">
                          {REASON_LABELS[report.reason] || report.reason}
                        </span>
                      </div>

                      <Link
                        to={targetLink}
                        className="mt-1.5 inline-flex items-center gap-1.5 font-heading font-bold text-[15px] text-[#221A14] hover:text-[#D35400] transition-colors"
                      >
                        <span className="truncate">
                          {report.targetLabel ||
                            `${report.targetType === 'ITEM' ? 'Vật phẩm' : 'Sinh viên'} #${report.targetId}`}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold border shrink-0 ${statusInfo.badgeClass}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{statusInfo.label}</span>
                  </span>
                </div>

                <p className="mt-3 text-[13.5px] text-[#2D241E] leading-relaxed bg-[#FAF6F0]/70 rounded-xl p-3 border border-[#EFE6DC]">
                  {report.description}
                </p>

                {!!report.images?.length && <div className="mt-3 grid grid-cols-3 gap-2">{report.images.map(image=><ApiImage key={image.imageId} src={image.url} alt={`Bằng chứng ${image.position}`} className="w-full h-28 rounded-xl object-cover" />)}</div>}
                {report.adminNote && (
                  <div className="mt-3 rounded-xl bg-[#FDF3E1]/70 border border-[#F6D399] p-3 text-[12.5px] text-[#6B3700]">
                    <strong className="font-semibold">Phản hồi từ Ban Quản Trị: </strong>
                    <span>{report.adminNote}</span>
                  </div>
                )}

                <div className="mt-3 pt-2.5 border-t border-[#F3E9DD] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#756A63]">
                  <span>Mã báo cáo: #{report.reportId}</span>
                  <span>
                    Gửi lúc: {formatDateTime(report.createdAt)} • Cập nhật:{' '}
                    {formatDateTime(report.updatedAt)}
                  </span>
                </div>
              </article>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-[12.5px] text-[#756A63]">
                Trang {page} / {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#E6DACD] bg-white text-[13px] font-medium text-[#221A14] hover:bg-[#FAF6F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#E6DACD] bg-white text-[13px] font-medium text-[#221A14] hover:bg-[#FAF6F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <span>Sau</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyReportsList;
