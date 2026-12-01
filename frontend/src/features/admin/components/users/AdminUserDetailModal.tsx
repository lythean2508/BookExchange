import { ApiImage } from '@/components/ui/ApiImage';
import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Gift,
  GraduationCap,
  LayoutGrid,
  Lock,
  Save,
  Shield,
  ShieldCheck,
  Star,
  Tag,
  TrendingUp,
  Unlock,
  X,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { useAdminUserDetail } from '../../hooks/useAdminUserDetail';
import {
  AdminUserDetailModalBodyProps,
  AdminUserDetailModalProps,
  AdminUserDetailTab,
  AdminUserPostRecord,
} from '../../types';

const renderPostTradeBadge = (post: AdminUserPostRecord) => {
  if (post.tradeType === 'FREE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D6F5E3] text-[#1E824C] text-[11px] font-bold">
        <Gift className="w-3 h-3" />
        {post.tradeLabel}
      </span>
    );
  }

  if (post.tradeType === 'EXCHANGE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF3E7] border border-[#F3D9BE] text-[#9E3D00] text-[11px] font-bold">
        <ArrowLeftRight className="w-3 h-3" />
        {post.tradeLabel}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#EBE3D8] text-[#5C4E45] text-[11px] font-bold">
      <Tag className="w-3 h-3" />
      {post.tradeLabel}
    </span>
  );
};

const renderPostStatusBadge = (post: AdminUserPostRecord) => {
  if (post.status === 'AVAILABLE') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF7EF] text-[#1E824C] text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
        {post.statusLabel}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF5E7] text-[#B85A14] text-[11px] font-bold">
      <span className="w-1.5 h-1.5 rounded-full bg-[#D35400]" />
      {post.statusLabel}
    </span>
  );
};

const AdminUserDetailModalBody: React.FC<AdminUserDetailModalBodyProps> = ({
  user,
  isMutating,
  onClose,
  onUserAction,
  onSaveNote,
  onNavigatePost,
}) => {
  const [activeTab, setActiveTab] = useState<AdminUserDetailTab>('POSTS');
  const [noteDraft, setNoteDraft] = useState(user.adminNote);
  const [isSavingLocal, setIsSavingLocal] = useState(false);

  const handleSaveClick = async () => {
    try {
      setIsSavingLocal(true);
      await onSaveNote(user.id, noteDraft);
    } finally {
      setIsSavingLocal(false);
    }
  };

  return (
    <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl border border-[#E6DACD] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="shrink-0 px-6 py-5 border-b border-[#EBE3D8] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white">
        <div className="flex items-start sm:items-center justify-between gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#C87A4B] to-[#9E3D00] text-white font-heading font-bold text-xl flex items-center justify-center shrink-0">
              {user.initials}
              {user.status === 'VERIFIED' && (
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1E824C] border-2 border-white" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-heading font-bold text-xl text-[#2D241E]">
                  {user.fullName}
                </h2>

                {user.status === 'VERIFIED' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D6F5E3] text-[#1E824C] text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Đã xác thực email .edu.vn
                  </span>
                )}
                {user.status === 'UNVERIFIED' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FDF5EC] border border-[#F3D9BE] text-[#9E3D00] text-xs font-bold">
                    Chưa xác thực email
                  </span>
                )}
                {user.status === 'SUSPENDED' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF1F1] border border-[#F5D0CD] text-[#D93829] text-xs font-bold">
                    <Lock className="w-3.5 h-3.5" />
                    Bị tạm khóa tài khoản
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#756A63] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[#5C4E45]">
                  MSSV: {user.studentCode || 'Chưa cập nhật'}
                </span>
                <span>•</span>
                <span>{user.facultyFullName}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#9E3D00]">
                  <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                  {user.trustScore !== null ? user.trustScore.toFixed(1) : 'Mới'}
                </span>
                <span>({user.reviewCount} lượt đánh giá uy tín)</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ sinh viên"
            className="lg:hidden w-9 h-9 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-[#5C4E45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 shrink-0 self-end lg:self-center whitespace-nowrap">
          <button
            type="button"
            disabled={isMutating}
            onClick={() => onUserAction(user, 'WARN')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF7E7] hover:bg-[#FAEBCA] border border-[#F2D99B] text-[#9E6B00] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Cảnh cáo
          </button>

          {user.status === 'SUSPENDED' ? (
            <button
              type="button"
              disabled={isMutating}
              onClick={() => onUserAction(user, 'UNSUSPEND')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF7EF] hover:bg-[#D5EFE0] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Unlock className="w-3.5 h-3.5" />
              Mở khóa tài khoản
            </button>
          ) : (
            <button
              type="button"
              disabled={isMutating}
              onClick={() => onUserAction(user, 'SUSPEND')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF1F1] hover:bg-[#FCE1DF] border border-[#F5D0CD] text-[#D93829] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              Tạm khóa tài khoản
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ sinh viên"
            className="hidden lg:flex w-9 h-9 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-[#5C4E45] items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5 bg-white">
        {/* Top 3-Column Overview Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl bg-[#FAF6F0]/75 border border-[#EBE3D8] p-4">
          {/* Column 1: Academics & Contact */}
          <div className="lg:col-span-4 space-y-3 lg:pr-4 lg:border-r lg:border-[#EBE3D8]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E3D00]">
              <GraduationCap className="w-4 h-4" />
              HỌC VỤ &amp; LIÊN HỆ
            </p>

            <div className="space-y-2.5 text-xs">
              <div>
                <p className="text-[#8C7A6B]">Email trường</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[#2D241E]">
                  <span>{user.email}</span>
                  {user.status === 'VERIFIED' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E824C]" />
                  )}
                </p>
              </div>

              <div>
                <p className="text-[#8C7A6B]">Số điện thoại</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-bold text-[#2D241E]">{user.phoneMasked}</span>
                  {user.isSmsOtpVerified && (
                    <span className="px-2 py-0.5 rounded bg-[#EFE7DC] text-[#5C4E45] text-[10px] font-bold">
                      SMS OTP
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[#8C7A6B]">Trường Đại học</p>
                <p className="mt-0.5 font-bold text-[#2D241E]">{user.universityName}</p>
              </div>

              <div>
                <p className="text-[#8C7A6B]">Ký túc xá lưu trú</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[#9E3D00]">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{user.dormDetail}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Activity KPIs */}
          <div className="lg:col-span-4 space-y-3 lg:px-2">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E3D00]">
              <TrendingUp className="w-4 h-4" />
              CHỈ SỐ HOẠT ĐỘNG SÀN
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-white border border-[#EBE3D8] p-3">
                <p className="text-[11px] text-[#756A63]">Tin đang đăng</p>
                <p className="font-heading font-bold text-lg text-[#2D241E] mt-0.5">
                  {user.activePostsCount}
                </p>
                <p className="text-[11px] font-semibold text-[#1E824C]">
                  {user.removedPostsCount ? `${user.removedPostsCount} tin bị gỡ` : 'Tất cả hợp lệ'}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#EBE3D8] p-3">
                <p className="text-[11px] text-[#756A63]">Đã giao dịch</p>
                <p className="font-heading font-bold text-lg text-[#2D241E] mt-0.5">
                  {user.completedTradesCount}
                </p>
                <p className="text-[11px] text-[#756A63]">Trao đổi hoàn tất</p>
              </div>

              <div className="rounded-xl bg-white border border-[#EBE3D8] p-3">
                <p className="text-[11px] text-[#756A63]">Vi phạm / Cảnh báo</p>
                <p
                  className={`font-heading font-bold text-lg mt-0.5 ${
                    user.violationReportsCount > 0 ? 'text-[#D93829]' : 'text-[#1E824C]'
                  }`}
                >
                  {user.violationReportsCount}
                </p>
                <p className="text-[11px] text-[#756A63]">
                  {user.violationReportsCount} cờ báo cáo
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#EBE3D8] p-3">
                <p className="text-[11px] text-[#756A63]">Thời gian gia nhập</p>
                <p className="font-heading font-bold text-base text-[#2D241E] mt-0.5">
                  {user.joinedAtDate}
                </p>
                <p className="text-[11px] text-[#756A63]">{user.joinedDurationLabel}</p>
              </div>
            </div>
          </div>

          {/* Column 3: Internal BQT Note */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-[#EBE3D8] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D241E]">
                  <Shield className="w-4 h-4 text-[#9E3D00]" />
                  Ghi chú nội bộ BQT:
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FDF3E7] text-[#9E3D00] text-[10px] font-bold">
                  Admin only
                </span>
              </div>

              <p className="text-[11px] text-[#756A63]">
                Chỉ hiển thị cho kiểm duyệt viên và ban quản trị KTX.
              </p>

              <textarea
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Nhập ghi chú đánh giá nội bộ về sinh viên này..."
                className="w-full rounded-xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-3 text-xs text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isSavingLocal}
                onClick={handleSaveClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs font-bold text-[#2D241E] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5 text-[#9E3D00]" />
                {isSavingLocal ? 'Đang lưu...' : 'Lưu ghi chú'}
              </button>
            </div>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="rounded-xl bg-[#FAF6F0] border border-[#EBE3D8] px-3 py-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('POSTS')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'POSTS'
                ? 'bg-white text-[#9E3D00] shadow-2xs border border-[#EBE3D8]'
                : 'text-[#5C4E45] hover:text-[#2D241E]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Tin đang hoạt động</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                activeTab === 'POSTS' ? 'bg-[#D35400] text-white' : 'bg-[#EFE7DC] text-[#5C4E45]'
              }`}
            >
              {user.activePostsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('REVIEWS')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'REVIEWS'
                ? 'bg-white text-[#9E3D00] shadow-2xs border border-[#EBE3D8]'
                : 'text-[#5C4E45] hover:text-[#2D241E]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Đánh giá &amp; Uy tín</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#EFE7DC] text-[#5C4E45] text-[11px] font-bold leading-none">
              {user.reviewCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('VIOLATIONS')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'VIOLATIONS'
                ? 'bg-white text-[#9E3D00] shadow-2xs border border-[#EBE3D8]'
                : 'text-[#5C4E45] hover:text-[#2D241E]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Lịch sử báo cáo &amp; Khiếu nại</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#EFE7DC] text-[#5C4E45] text-[11px] font-bold leading-none">
              {user.violationReportsCount}
            </span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'POSTS' && (
          <div className="rounded-2xl border border-[#EBE3D8] overflow-hidden">
            {user.posts.length === 0 ? (
              <EmptyState
                title="Sinh viên chưa có bài đăng hoạt động"
                description="Hiện tại tài khoản này không có bài đăng nào đang hiển thị trên sàn."
                className="border-0 rounded-none"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAF6F0]/90 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
                      <th className="py-3 pl-4 pr-3">VẬT PHẨM TRAO ĐỔI</th>
                      <th className="py-3 px-3 w-[125px]">DANH MỤC</th>
                      <th className="py-3 px-3 w-[155px]">HÌNH THỨC GIAO DỊCH</th>
                      <th className="py-3 px-3 w-[140px]">MỨC PHÍ / GIÁ</th>
                      <th className="py-3 px-3 w-[145px]">TRẠNG THÁI</th>
                      <th className="py-3 pl-3 pr-4 text-right w-[105px]">CHI TIẾT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2EBE1]">
                    {user.posts.map((post) => (
                      <tr key={post.id} className="hover:bg-[#FAF6F0]/45 transition-colors">
                        <td className="py-3.5 pl-4 pr-3">
                          <div className="flex items-center gap-3">
                            <ApiImage
                              src={post.thumbnailUrl}
                              alt={post.title}
                              className="w-11 h-11 rounded-xl object-cover border border-[#EBE3D8] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-heading font-bold text-xs sm:text-sm text-[#2D241E] line-clamp-1">
                                {post.title}
                              </p>
                              <p className="text-[11px] text-[#756A63] mt-0.5 line-clamp-1">
                                {post.subtitle}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#5C4E45]">{post.categoryLabel}</td>
                        <td className="py-3.5 px-3">{renderPostTradeBadge(post)}</td>
                        <td
                          className={`py-3.5 px-3 text-xs sm:text-sm font-bold ${
                            post.tradeType === 'FREE' ? 'text-[#1E824C]' : 'text-[#2D241E]'
                          }`}
                        >
                          {post.priceText}
                        </td>
                        <td className="py-3.5 px-3">{renderPostStatusBadge(post)}</td>
                        <td className="py-3.5 pl-3 pr-4 text-right">
                          <button
                            type="button"
                            onClick={() => onNavigatePost(post.targetPostId)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#9E3D00] hover:underline cursor-pointer"
                          >
                            <span>Xem bài viết</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'REVIEWS' && (
          <div className="space-y-3">
            {user.reviews.length === 0 ? (
              <EmptyState
                title="Chưa có đánh giá uy tín nào"
                description="Sinh viên này chưa phát sinh đánh giá từ giao dịch hoàn tất."
              />
            ) : (
              user.reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl bg-[#FAF6F0]/60 border border-[#EBE3D8] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-bold text-sm text-[#2D241E]">
                        {review.reviewerName}
                      </span>
                      <span className="text-xs text-[#756A63]">({review.reviewerFaculty})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#D35400]">
                        <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                        {review.rating}.0
                      </span>
                      <span className="text-xs text-[#8C7A6B]">• {review.createdAtLabel}</span>
                    </div>
                  </div>
                  <p className="text-sm text-[#2D241E]">{review.comment}</p>
                  <p className="text-xs text-[#756A63]">
                    Món trao đổi: <strong className="text-[#5C4E45]">{review.itemTitle}</strong>
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'VIOLATIONS' && (
          <div className="space-y-3">
            {user.violations.length === 0 ? (
              <EmptyState
                title="Không có lịch sử báo cáo hay khiếu nại"
                description="Sinh viên này hiện duy trì lịch sử giao dịch an toàn và chưa có vi phạm nào."
              />
            ) : (
              user.violations.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#FDF1F1]/75 border border-[#F5D0CD] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-bold text-xs text-[#D93829]">
                        {item.reportCode}
                      </span>
                      <span className="text-xs text-[#8C7A6B]">• {item.createdAtLabel}</span>
                    </div>
                    <p className="text-sm font-bold text-[#2D241E] mt-1">{item.reasonTitle}</p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#F5D0CD] text-xs font-bold text-[#D93829] self-start sm:self-center">
                    {item.outcomeLabel}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminUserDetailModal: React.FC<AdminUserDetailModalProps> = ({
  userId,
  isOpen,
  isMutating = false,
  onClose,
  onUserAction,
  onSaveNote,
  onNavigatePost,
}) => {
  const { data, isLoading } = useAdminUserDetail(isOpen ? userId : null);
  const user = data?.data;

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

  if (!isOpen || !userId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết hồ sơ sinh viên"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {isLoading || !user ? (
        <div className="bg-white w-full max-w-5xl rounded-3xl border border-[#E6DACD] p-6 space-y-4">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : (
        <AdminUserDetailModalBody
          key={`${user.id}-${user.adminNote}`}
          user={user}
          isMutating={isMutating}
          onClose={onClose}
          onUserAction={onUserAction}
          onSaveNote={onSaveNote}
          onNavigatePost={onNavigatePost}
        />
      )}
    </div>
  );
};
