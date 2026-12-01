import React from 'react';
import { DetailedDescriptionSectionProps } from '../../types';

const FIGMA_QUICK_TAGS = [
  '+ Không quăn góc / rách',
  '+ Kèm bài giải chi tiết',
  '+ Đã bọc bìa kiếng cẩn thận',
];

export const DetailedDescriptionSection: React.FC<DetailedDescriptionSectionProps> = ({
  description,
  onDescriptionChange,
  onAddQuickTag,
  maxLength = 1000,
  className = '',
}) => {
  return (
    <section
      className={`bg-white rounded-[14px] border border-border-card p-5 sm:p-6 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] transition-all ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-[#F3E9DD] text-[#9E3D00] flex items-center justify-center font-bold text-xs shrink-0 select-none">
            5
          </span>
          <h2 className="font-heading text-base sm:text-lg font-bold text-[#221A14]">
            Mô tả chi tiết
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[#756A63]">
          Tối thiểu 20 ký tự
        </span>
      </div>

      <div className="mt-4 space-y-3 pl-0 sm:pl-8">
        <textarea
          rows={5}
          maxLength={maxLength}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Mô tả kỹ tình trạng sách/món đồ, phụ kiện tặng kèm, lý do pass hoặc lưu ý khi trao đổi..."
          className="w-full min-h-[130px] bg-white border border-[#EFE6DC] rounded-xl p-3.5 text-xs sm:text-sm text-[#221A14] placeholder:text-[#9E928A] focus:outline-none focus:border-[#9E3D00] focus:ring-2 focus:ring-[#9E3D00]/10 transition-colors resize-y leading-relaxed font-body"
        />

        {/* Quick tags prompt */}
        <div>
          <span className="block text-[11px] sm:text-xs text-[#756A63] mb-2 font-medium">
            Chạm để thêm nhanh ghi chú thông dụng:
          </span>
          <div className="flex flex-wrap gap-2">
            {FIGMA_QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onAddQuickTag(tag.replace(/^\+\s*/, ''))}
                className="text-xs bg-[#F3E9DD] hover:bg-[#FDF3E1] text-[#594238] hover:text-[#9E3D00] px-3.5 py-1.5 rounded-full transition-colors font-medium cursor-pointer select-none"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
