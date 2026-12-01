import React from 'react';
import { BookOpen, Download, Megaphone } from 'lucide-react';

import { AdminCommandBannerProps } from '../types';

export const AdminCommandBanner: React.FC<AdminCommandBannerProps> = ({
  campusLabel,
  onExportReport,
  onOpenAnnouncementModal,
  className = '',
}) => {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 sm:px-6 shadow-warm-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 font-body ${className}`}
    >
      {/* Left: Brand Icon + Title + Status */}
      <div className="flex items-start sm:items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-2xl bg-[#FDF3E1] border border-[#F5D7B2] text-[#D35400] flex items-center justify-center shrink-0">
          <BookOpen className="w-6 h-6 stroke-[2]" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading font-bold text-lg sm:text-xl text-[#2D241E] tracking-tight">
              Trung tâm Điều phối SinhVienPass
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1E824C] text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
              <span>Hệ thống ổn định</span>
            </span>
          </div>

          <p className="text-xs sm:text-[13px] text-[#756A63] mt-1">
            {campusLabel} • Đợt cao điểm kỳ I năm học 2026–2027
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onExportReport}
          className="h-10 px-4 rounded-xl bg-white border border-[#E6DACD] hover:border-[#D35400] hover:bg-[#FAF6F0] text-xs font-semibold text-[#2D241E] inline-flex items-center gap-2 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#756A63]" />
          <span>Xuất báo cáo tuần</span>
        </button>

        <button
          type="button"
          onClick={onOpenAnnouncementModal}
          className="h-10 px-4 rounded-xl bg-[#9E3D00] hover:bg-[#853300] active:scale-98 text-white text-xs font-bold inline-flex items-center gap-2 shadow-warm-xs transition-all cursor-pointer"
        >
          <Megaphone className="w-4 h-4" />
          <span>Gửi thông báo KTX</span>
        </button>
      </div>
    </section>
  );
};

export default AdminCommandBanner;
