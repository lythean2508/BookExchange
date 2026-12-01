import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { CreatePostHeaderProps } from '../../types';

export const CreatePostHeader: React.FC<CreatePostHeaderProps> = ({
  onBack,
  title = 'Đăng tin mới',
  subtitle = 'Chia sẻ giáo trình, thiết bị học tập và đồ dùng KTX cùng sinh viên ĐHQG TP.HCM',
  className = '',
}) => {
  return (
    <div className={`space-y-3.5 ${className}`}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#756A63] hover:text-[#9E3D00] transition-colors cursor-pointer group font-body"
        >
          <ChevronLeft className="w-4 h-4 text-[#756A63] group-hover:text-[#9E3D00] transition-transform group-hover:-translate-x-0.5 stroke-[2.5]" />
          <span>Quay lại</span>
        </button>
      )}

      <div>
        <h1 className="font-heading text-2xl sm:text-[32px] font-bold text-[#221A14] tracking-tight leading-tight">
          {title}
        </h1>
        <p className="font-body text-xs sm:text-[15px] text-[#756A63] mt-1.5 leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
};
