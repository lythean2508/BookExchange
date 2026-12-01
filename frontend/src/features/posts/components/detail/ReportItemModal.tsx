import { ApiImage } from '@/components/ui/ApiImage';
import { validateImages } from '@/api/contracts';
import React, { useState, useRef } from 'react';
import {
  X,
  Flag,
  Lock,
  UploadCloud,
  AlertCircle,
} from 'lucide-react';
import {
  ReportReason,
  ReportItemModalProps,
  CreateReportPayload,
} from '@/types';
import { useToast } from '@/components/feedback/Toast';
import { useCreateReport } from '@/features/reports/hooks/useCreateReport';

export type { ReportItemModalProps };

const REPORT_REASONS: Array<{
  id: ReportReason;
  label: string;
  isSevere?: boolean;
}> = [
  {
    id: 'SCAM_DEPOSIT',
    label: 'Dấu hiệu lừa đảo / Yêu cầu chuyển cọc trước',
    isSevere: true,
  },
  {
    id: 'WRONG_DESCRIPTION',
    label: 'Sản phẩm không đúng mô tả / Hư hỏng nặng không báo trước',
  },
  {
    id: 'NO_SHOW',
    label: 'Bùng kèo / Không đến điểm hẹn đúng giờ',
  },
  {
    id: 'FAKE_STUDENT_SPAM',
    label: 'Tài khoản giả mạo sinh viên / Spam / Đăng bài hàng loạt',
  },
  {
    id: 'PROHIBITED_COPYRIGHT',
    label: 'Hàng cấm / Vi phạm bản quyền / Tài liệu cấm lưu hành',
  },
  {
    id: 'HARASSMENT',
    label: 'Hành vi khiếm nhã / Quấy rối khi nhắn tin trao đổi',
  },
  {
    id: 'OTHER',
    label: 'Lý do khác',
  },
];

export const ReportItemModal: React.FC<ReportItemModalProps> = ({
  isOpen,
  onClose,
  product,
  targetType = 'ITEM',
  reporterId = 0,
  onSubmitSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState<ReportReason>('SCAM_DEPOSIT');
  const [description, setDescription] = useState('');
  const [proofFiles, setProofFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const createReportMutation = useCreateReport();
  const isSubmitting = createReportMutation.isPending;

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const availableSlots = 6 - proofFiles.length;
    if (availableSlots <= 0) {
      showToast({
        type: 'info',
        message: 'Bạn chỉ có thể đính kèm tối đa 6 ảnh bằng chứng.',
      });
      return;
    }

    try { validateImages(files, proofFiles.length + files.length); } catch (error) {showToast({type:'error',message:(error as Error).message});return;}
    const validFiles = files.slice(0, availableSlots);
    const newPreviews = validFiles.map((file) => URL.createObjectURL(file));

    setProofFiles((prev) => [...prev, ...validFiles]);
    setFilePreviews((prev) => [...prev, ...newPreviews]);

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    URL.revokeObjectURL(filePreviews[index]);
    setProofFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (description.trim().length < 1 || description.trim().length > 2000) {
      showToast({
        type: 'error',
        message: 'Vui lòng nhập mô tả chi tiết từ 1 đến 2000 ký tự.',
      });
      return;
    }

    const payload: CreateReportPayload = {
      target_type: targetType,
      target_id: product.item_id,
      reporter_id: reporterId,
      reason: selectedReason,
      description: description.trim(),
      proof_images: proofFiles,
    };

    try {
      await createReportMutation.mutateAsync({
        targetType,
        targetId: product.item_id,
        targetLabel: product.title,
        reason: selectedReason,
        description: description.trim(),
        proofImages: proofFiles,
      });

      filePreviews.forEach((url) => URL.revokeObjectURL(url));
      setDescription('');
      setProofFiles([]);
      setFilePreviews([]);
      setSelectedReason('SCAM_DEPOSIT');
      onSubmitSuccess?.(payload);
      onClose();
    } catch {
      // Lỗi đã được xử lý toast trong useCreateReport
    }
  };

  const formatPrice = (val: number | null) => {
    if (val === null || val === undefined) return '0 đ';
    return `${val.toLocaleString('vi-VN')} đ`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in-0 duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[560px] max-w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E6DACD]/60 shadow-[0_16px_40px_rgba(45,36,30,0.18)] flex flex-col font-body text-[#2D241E]"
      >
        {/* A. Header Modal */}
        <div className="flex items-start justify-between p-6 pb-4 border-b border-[#EFE6DC]/60">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FBECEB] flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5 text-[#C0392B] fill-[#C0392B]" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="font-heading font-bold text-[18px] text-[#2D241E] leading-tight"
              >
                {targetType === 'USER'
                  ? 'Báo cáo tài khoản vi phạm'
                  : 'Báo cáo tin đăng vi phạm'}
              </h2>
              <p className="text-[13px] text-[#756A63] mt-0.5">
                Giúp xây dựng cộng đồng trao đổi sinh viên an toàn và minh bạch.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[#756A63] hover:text-[#2D241E] p-1.5 rounded-lg hover:bg-[#F3E9DD]/50 cursor-pointer transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* B. Khung Tóm Tắt Đối Tượng Bị Báo Cáo */}
        <div className="bg-[#FAF6F0] rounded-xl p-3.5 mx-6 mt-4 border border-[#EFE6DC]">
          <h3 className="font-heading font-semibold text-[14px] text-[#2D241E] truncate">
            {product.title}
          </h3>
          <div className="flex items-center gap-1.5 text-[12px] text-[#756A63] mt-1 flex-wrap">
            {targetType === 'ITEM' && product.price !== null && (
              <>
                <span className="font-heading font-bold text-[13.5px] text-[#D35400]">
                  {formatPrice(product.price)}
                </span>
                <span>•</span>
              </>
            )}
            <span>
              {targetType === 'USER' ? 'Sinh viên: ' : 'Người đăng: '}
              <strong className="text-[#2D241E] font-medium">{product.seller_name}</strong> ({product.campus_name})
            </span>
          </div>
        </div>

        {/* C. Form Báo Cáo Vi Phạm */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          <div className="p-6 pt-4 space-y-4">
            {/* 1. Danh sách lý do vi phạm (Radio Group) */}
            <div>
              <label className="block text-[13.5px] font-semibold text-[#2D241E] mb-2 font-heading">
                {targetType === 'USER'
                  ? 'Lý do bạn báo cáo người dùng này: '
                  : 'Lý do bạn báo cáo bài viết này: '}
                <span className="text-[#C0392B]">*</span>
              </label>

              <div className="space-y-2">
                {REPORT_REASONS.map((reason) => {
                  const isSelected = selectedReason === reason.id;
                  return (
                    <label
                      key={reason.id}
                      onClick={() => setSelectedReason(reason.id)}
                      className={`min-h-[44px] py-2 px-4 rounded-xl border flex items-center justify-between cursor-pointer transition-colors select-none ${
                        isSelected
                          ? 'border-[#C0392B] bg-[#FBECEB]/30 shadow-xs'
                          : 'border-[#EFE6DC] bg-[#FAF6F0]/60 hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-[#C0392B]' : 'border-[#B8ACA4]'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[#C0392B]" />
                          )}
                        </div>
                        <span
                          className={`text-[13px] ${
                            isSelected
                              ? 'text-[#2D241E] font-semibold'
                              : 'text-[#2D241E] font-normal'
                          }`}
                        >
                          {reason.label}
                        </span>
                      </div>

                      {reason.isSevere && (
                        <span className="bg-[#C0392B] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 shadow-xs">
                          Nghiêm trọng
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Ô nhập mô tả chi tiết */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13.5px] font-semibold text-[#2D241E] font-heading">
                  Mô tả chi tiết vi phạm <span className="text-[#C0392B]">*</span>
                </label>
                <span className="text-[11px] text-[#756A63]">Từ 1 đến 2000 ký tự</span>
              </div>

              <textarea
                required
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ví dụ: Người bán yêu cầu chuyển tiền cọc 50k qua MoMo/ngân hàng nhưng từ chối hẹn gặp trực tiếp tại sảnh KTX..."
                className="w-full h-[85px] p-3.5 bg-[#FAF6F0]/40 border border-[#EFE6DC] rounded-xl text-[13px] text-[#2D241E] focus:outline-none focus:border-[#C0392B] transition-colors resize-none placeholder:text-[#9E928A]"
              />

              <div className="flex items-center justify-between mt-1 text-[11px]">
                {description.trim().length > 2000 ? (
                  <span className="text-[#C0392B] flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Cần nhập thêm {10 - description.trim().length} ký tự
                  </span>
                ) : (
                  <span />
                )}
                <span className="text-[#756A63] ml-auto">
                  {description.length}/2000 ký tự
                </span>
              </div>
            </div>

            {/* 3. Tải lên ảnh chụp bằng chứng */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13.5px] font-semibold text-[#2D241E] font-heading">
                  Ảnh chụp bằng chứng (nếu có)
                </label>
                <span className="text-[11px] text-[#756A63]">Tối đa 6 ảnh JPEG/PNG, mỗi ảnh tối đa 5 MB</span>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png,image/jpeg,image/jpg"
                multiple
                className="hidden"
              />

              {/* Dropzone Container */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="h-[52px] rounded-xl border border-dashed border-[#E6DACD] bg-[#FAF6F0]/60 hover:bg-[#F3E9DD]/50 p-3 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <UploadCloud className="w-4 h-4 text-[#756A63]" />
                <span className="text-[12px] text-[#756A63]">
                  Nhấp hoặc kéo thả ảnh chụp màn hình tin nhắn / chuyển khoản
                </span>
              </div>

              {/* Previews */}
              {filePreviews.length > 0 && (
                <div className="flex items-center gap-3 mt-2.5">
                  {filePreviews.map((preview, idx) => (
                    <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#EFE6DC] group shadow-2xs">
                      <ApiImage
                        src={preview}
                        alt={`Bằng chứng ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(idx);
                        }}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 hover:bg-[#C0392B] text-white flex items-center justify-center text-[10px] cursor-pointer"
                        title="Xóa ảnh"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* D. Hộp Lưu Ý Ẩn Danh & Bảo Vệ Sinh Viên */}
          <div className="bg-[#FBECEB] border border-[#F5C6CB] rounded-xl p-3 mx-6 my-2 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#C0392B] mt-0.5 shrink-0" />
            <p className="text-[12px] text-[#5C1D16] leading-relaxed">
              <strong className="font-semibold text-[#5C1D16]">
                Báo cáo chỉ được hiển thị cho bạn và quản trị viên
              </strong>{' '}
              với người đăng. Ban Quản Trị sẽ xem xét nội dung và bằng chứng trước khi xử lý.
            </p>
          </div>

          {/* E. Cụm Nút Hành Động Ở Footer */}
          <div className="p-4 px-6 border-t border-[#EFE6DC]/60 flex items-center justify-end gap-3 bg-[#FAF6F0]/30 rounded-b-2xl mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#F3E9DD] hover:bg-[#E6DACD] text-[#756A63] font-semibold text-[13px] font-heading cursor-pointer transition-colors"
            >
              Hủy bỏ
            </button>

            <button
              type="submit"
              disabled={isSubmitting || description.trim().length < 1 || description.trim().length > 2000}
              className="px-5 py-2.5 rounded-xl bg-[#C0392B] hover:bg-[#A93226] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-[13px] font-heading shadow-md flex items-center gap-2 cursor-pointer transition-colors active:scale-98"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang gửi...</span>
                </>
              ) : (
                <>
                  <Flag className="w-4 h-4 stroke-[2.2]" />
                  <span>Gửi báo cáo vi phạm</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportItemModal;
