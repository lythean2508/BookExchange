import React from 'react';
import { Loader2, Send } from 'lucide-react';
import { CreatePostFooterProps } from '../../types';

export const CreatePostFooter: React.FC<CreatePostFooterProps> = ({
  agreedToTerms,
  onAgreedToTermsChange,
  onSaveDraft,
  onSubmit,
  isSubmitting,
  isSubmitDisabled,
  submitLabel = 'Đăng tin ngay',
  submittingLabel = 'Đang đăng tin...',
  secondaryLabel = 'Lưu bản nháp',
  className = '',
}) => {
  return (
    <div className={`space-y-5 pt-2 ${className}`}>
      {/* Checkbox cam kết: "Tôi cam đoan thông tin và hình ảnh sản phẩm là chính xác, không đăng tài liệu vi phạm bản quyền hoặc lừa đảo." */}
      <label className="flex items-start gap-2.5 cursor-pointer select-none group">
        <input
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => onAgreedToTermsChange(e.target.checked)}
          className="w-4 h-4 mt-0.5 rounded text-[#9E3D00] border-[#E6DACD] focus:ring-[#9E3D00]/20 accent-[#9E3D00] cursor-pointer shrink-0"
        />
        <span className="text-xs sm:text-[13px] text-[#221A14] leading-relaxed font-medium group-hover:text-[#9E3D00] transition-colors">
          Tôi cam đoan thông tin và hình ảnh sản phẩm là chính xác, không đăng tài liệu vi phạm bản quyền hoặc lừa đảo.
        </span>
      </label>

      {/* Cụm 2 nút hành động (Flex row justify-between) */}
      <div className="flex items-center justify-between pt-2">
        {/* Nút trái: "Lưu bản nháp" (Nền trắng #FFFFFF, viền mỏng/outline, chữ #756A63, bo góc 12px, cao 40px) */}
        <button
          type="button"
          onClick={onSaveDraft}
          className="h-[40px] px-5 sm:px-6 rounded-xl text-xs sm:text-[13px] font-semibold text-[#756A63] hover:text-[#221A14] bg-white border border-[#EFE6DC] hover:border-[#E6DACD] shadow-xs transition-all cursor-pointer"
        >
          {secondaryLabel}
        </button>

        {/* Nút phải: Submit */}
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitDisabled || isSubmitting}
          className="h-[44px] px-6 sm:px-8 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#9E3D00] hover:bg-[#853400] active:scale-[0.98] shadow-[0px_4px_14px_rgba(211,84,0,0.25)] flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:shadow-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{submittingLabel}</span>
            </>
          ) : (
            <>
              <span>{submitLabel}</span>
              <Send className="w-4 h-4 stroke-[2.2]" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
