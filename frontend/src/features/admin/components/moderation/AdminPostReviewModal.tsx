import { ApiImage } from '@/components/ui/ApiImage';
import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Gavel,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  UserSquare2,
  X,
} from 'lucide-react';

import { ADMIN_REJECTION_REASONS } from '@/mocks/data/mockAdminPendingPosts';

import {
  AdminPostReviewModalBodyProps,
  AdminPostReviewModalProps,
} from '../../types';

const getInitials = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

const AdminPostReviewModalBody: React.FC<AdminPostReviewModalBodyProps> = ({
  post,
  isSubmitting,
  onClose,
  onApprove,
  onReject,
  onViewProfile,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [validationError, setValidationError] = useState('');

  const activeImage = post.images[activeImageIdx] || post.images[0];

  const handleToggleReason = (reason: string) => {
    setValidationError('');
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((item) => item !== reason) : [...prev, reason]
    );
  };

  const handleRejectClick = () => {
    if (selectedReasons.length === 0 && !feedbackNote.trim()) {
      setValidationError(
        'Vui lòng chọn ít nhất 1 lý do từ chối nhanh hoặc nhập ghi chú phản hồi cho sinh viên.'
      );
      return;
    }
    onReject(post, selectedReasons, feedbackNote.trim());
  };

  return (
    <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl border border-[#E6DACD] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#EBE3D8] flex items-start justify-between gap-4 bg-white">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading font-bold text-lg sm:text-xl text-[#2D241E]">
              Chi tiết tin đăng kiểm duyệt
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#C26D1F] text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D35400]" />
              Chờ duyệt
            </span>
          </div>
          <p className="text-xs text-[#756A63] mt-1 flex flex-wrap items-center gap-1.5">
            <span>Quản lý tin đăng</span>
            <span>/</span>
            <span className="font-semibold text-[#5C4E45]">
              Chi tiết bài viết #{post.code}
            </span>
            <span>•</span>
            <Clock className="w-3.5 h-3.5 text-[#8C7A6B]" />
            <span>Gửi {post.submittedAtLabel}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng modal kiểm duyệt"
          className="w-9 h-9 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D8] text-[#5C4E45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable 2-Column Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN (7 cols): Media Gallery + Item Details + SafeScan */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Image */}
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#EBE3D8] bg-[#FAF6F0]">
              {activeImage && (
                <ApiImage
                  src={activeImage.url}
                  alt={activeImage.label}
                  className="w-full h-full object-cover"
                />
              )}

              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#F6B93B]" />
                {post.conditionBadge}
              </span>

              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#2D241E] text-xs font-bold shadow-xs">
                <GraduationCap className="w-3.5 h-3.5 text-[#9E3D00]" />
                {post.universityBadge}
              </span>
            </div>

            {/* 4 Thumbnail Switcher */}
            <div className="grid grid-cols-4 gap-3">
              {post.images.map((image, idx) => {
                const isSelected = idx === activeImageIdx;
                return (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                        : 'border-[#EBE3D8] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <ApiImage
                      src={image.url}
                      alt={image.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 py-0.5 bg-black/65 text-white text-[10px] font-semibold text-center">
                      {image.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Post Title & Badges */}
            <div className="space-y-2.5 pt-1">
              <h3 className="font-heading font-bold text-lg sm:text-xl text-[#2D241E] leading-snug">
                {post.title}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E824C] text-white text-xs font-bold">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  {post.tradeLabel}
                </span>

                {post.tradeType !== 'FREE' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDF3E7] border border-[#F3D9BE] text-[#9E3D00] text-xs font-bold">
                    {post.priceText}
                  </span>
                )}

                {post.exchangeTarget && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#EBE3D8] text-[#9E3D00] text-xs font-semibold">
                    <ArrowLeftRight className="w-3 h-3" />
                    {post.exchangeTarget}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#EBE3D8] text-[#5C4E45] text-xs font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-[#8C7A6B]" />
                  {post.categoryLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#EBE3D8] text-[#5C4E45] text-xs font-medium">
                  <GraduationCap className="w-3.5 h-3.5 text-[#8C7A6B]" />
                  {post.courseCode.split(' ')[0]} {post.facultyName}
                </span>
              </div>
            </div>

            {/* Physical Condition Box */}
            <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading font-bold text-sm text-[#2D241E]">
                  Tình trạng vật lý:
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FDF3E7] text-[#C26D1F] text-[11px] font-bold">
                  {post.conditionLabel}
                </span>
              </div>
              <p className="text-sm text-[#5C4E45] leading-relaxed">{post.conditionDetail}</p>
            </div>

            {/* Student Quote Box */}
            <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7A6B]">
                LỜI NHẮN SINH VIÊN GỬI LÊN BẢNG TIN:
              </p>
              <div className="rounded-xl bg-white border border-[#EBE3D8] p-3.5">
                <p className="text-sm italic text-[#2D241E] leading-relaxed">
                  {post.studentMessage}
                </p>
              </div>
            </div>

            {/* AI SafeScan Banner */}
            <div className="rounded-2xl bg-[#EAF7EF] border border-[#CBEAD7] p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#1E824C] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[#1E824C]">{post.safeScan.headline}</p>
                <p className="text-xs text-[#2E6B49] leading-relaxed">{post.safeScan.detail}</p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Author Card + Trust Card + Moderation Decision */}
          <div className="lg:col-span-5 space-y-4">
            {/* Author Card */}
            <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#D35400] text-white font-heading font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(post.author.fullName)}
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-bold text-base text-[#2D241E] truncate">
                    {post.author.fullName}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="text-xs text-[#756A63]">
                      MSSV: {post.author.studentCode}
                    </span>
                    {post.author.isEduEmailVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF7EF] text-[#1E824C] text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Email SV trường
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#EBE3D8] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[#756A63]">
                    <Mail className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    Email:
                  </span>
                  <span className="font-semibold text-[#2D241E] truncate">{post.author.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[#756A63]">
                    <Phone className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    SĐT xác thực:
                  </span>
                  <span className="font-semibold text-[#2D241E]">{post.author.maskedPhone}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[#756A63]">
                    <MapPin className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    Điểm hẹn KTX:
                  </span>
                  <span className="font-bold text-[#9E3D00]">{post.author.dormPoint}</span>
                </div>
              </div>
            </div>

            {/* Trust Score Card */}
            <div className="rounded-2xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-heading font-bold text-sm text-[#2D241E]">
                  <Award className="w-4 h-4 text-[#D35400]" />
                  Điểm tín nhiệm sinh viên
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                  {post.author.trustScore.toFixed(1)} / 5.0
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white border border-[#EBE3D8] py-3 px-2 text-center">
                  <p className="font-heading font-bold text-lg text-[#1E824C]">
                    {post.author.completedTrades}
                  </p>
                  <p className="text-[11px] text-[#756A63]">Giao lưu thành công</p>
                </div>
                <div className="rounded-xl bg-white border border-[#EBE3D8] py-3 px-2 text-center">
                  <p className="font-heading font-bold text-lg text-[#2D241E]">
                    {post.author.violationReports}
                  </p>
                  <p className="text-[11px] text-[#756A63]">Khiếu nại vi phạm</p>
                </div>
              </div>

              <div className="rounded-xl bg-[#EAF7EF]/70 border border-[#CBEAD7] px-3 py-2 flex items-center gap-1.5 text-xs font-medium text-[#1E824C]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Đã hoạt động {post.author.activeMonths} tháng • Hồ sơ sinh viên tích cực
                </span>
              </div>
            </div>

            {/* Decision Panel */}
            <div className="rounded-2xl bg-white border border-[#EBE3D8] p-4 space-y-3.5">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#2D241E]">
                <Gavel className="w-4 h-4 text-[#D35400]" />
                <span>Quyết định phê duyệt:</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#756A63]">
                  Lý do từ chối nhanh (nếu có lỗi):
                </p>
                <div className="flex flex-wrap gap-2">
                  {ADMIN_REJECTION_REASONS.map((reason) => {
                    const isPicked = selectedReasons.includes(reason);
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => handleToggleReason(reason)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          isPicked
                            ? 'bg-[#FDF1F1] border-[#D93829] text-[#D93829]'
                            : 'bg-[#FAF6F0] border-[#E6DACD] text-[#5C4E45] hover:border-[#D35400]/50'
                        }`}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#756A63]">
                  Ghi chú phản hồi cho sinh viên:
                </label>
                <textarea
                  rows={3}
                  value={feedbackNote}
                  onChange={(e) => {
                    setValidationError('');
                    setFeedbackNote(e.target.value);
                  }}
                  placeholder="Nhập ghi chú hoặc lý do cần chỉnh sửa trước khi đăng..."
                  className="w-full rounded-xl bg-[#FAF6F0]/65 border border-[#EBE3D8] p-3 text-xs sm:text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] resize-none"
                />
              </div>

              {validationError && (
                <p className="text-xs font-medium text-[#D93829] bg-[#FDF1F1] border border-[#F5D0CD] rounded-lg px-3 py-2">
                  {validationError}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#EBE3D8] bg-white flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onViewProfile(post)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#E6DACD] text-[#2D241E] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <UserSquare2 className="w-4 h-4 text-[#5C4E45]" />
          Xem trang cá nhân
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleRejectClick}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FDF1F1] hover:bg-[#FCE1DF] disabled:opacity-50 text-[#D93829] border border-[#F4C7C3] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            Từ chối duyệt
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onApprove(post, feedbackNote.trim())}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1E824C] hover:bg-[#17683C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {isSubmitting ? 'Đang xử lý...' : 'Duyệt bài đăng'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdminPostReviewModal: React.FC<AdminPostReviewModalProps> = ({
  post,
  isOpen,
  isSubmitting = false,
  onClose,
  onApprove,
  onReject,
  onViewProfile,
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

  if (!isOpen || !post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Kiểm duyệt bài viết ${post.code}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <AdminPostReviewModalBody
        key={post.id}
        post={post}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onApprove={onApprove}
        onReject={onReject}
        onViewProfile={onViewProfile}
      />
    </div>
  );
};
