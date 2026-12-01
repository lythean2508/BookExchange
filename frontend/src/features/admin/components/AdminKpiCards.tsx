import React from 'react';
import {
  BookOpen,
  TrendingUp,
  GraduationCap,
  Repeat,
  CheckCircle2,
  Handshake,
  HeartHandshake,
  Leaf,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';

import { AdminKpiCardsProps } from '../types';

export const AdminKpiCards: React.FC<AdminKpiCardsProps> = ({
  kpis,
  onOpenReports,
  className = '',
}) => {
  return (
    <section
      aria-label="Chỉ số tổng quan hệ thống"
      className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 font-body ${className}`}
    >
      {/* Card 1: Tin đăng mới trong tuần */}
      <article className="bg-white rounded-2xl border border-[#EBE3D8] p-5 shadow-warm-xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#FDF3E1] text-[#D35400] flex items-center justify-center shrink-0">
            <BookOpen className="w-4.5 h-4.5" />
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1E824C] text-[11px] font-bold">
            <TrendingUp className="w-3 h-3" />
            <span>{kpis.newPostsGrowthText}</span>
          </span>
        </div>

        <div className="mt-4">
          <div className="font-heading font-bold text-[28px] text-[#2D241E] leading-none">
            {kpis.newPostsCount.toLocaleString('en-US')}
          </div>
          <p className="text-xs font-semibold text-[#2D241E] mt-2">
            Tin đăng mới trong tuần
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F3EFEA] flex items-center gap-1.5 text-[11.5px] text-[#756A63]">
          <GraduationCap className="w-3.5 h-3.5 text-[#9E928A] shrink-0" />
          <span className="truncate">Tin sách giáo trình &amp; đồ dùng KTX mới</span>
        </div>
      </article>

      {/* Card 2: Tỷ lệ đổi đồ & giao dịch xong */}
      <article className="bg-white rounded-2xl border border-[#EBE3D8] p-5 shadow-warm-xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#1E824C] flex items-center justify-center shrink-0">
            <Repeat className="w-4.5 h-4.5" />
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1E824C] text-[11px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Hiệu quả cao</span>
          </span>
        </div>

        <div className="mt-4">
          <div className="font-heading font-bold text-[28px] text-[#1E824C] leading-none">
            {kpis.completionRatePercent.toFixed(1)}%
          </div>
          <p className="text-xs font-semibold text-[#2D241E] mt-2">
            Tỷ lệ đổi đồ &amp; giao dịch xong
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F3EFEA] flex items-center gap-1.5 text-[11.5px] text-[#756A63]">
          <Handshake className="w-3.5 h-3.5 text-[#9E928A] shrink-0" />
          <span className="truncate">
            {kpis.completedTradesCount.toLocaleString('en-US')} giao dịch KTX hoàn tất trực tiếp
          </span>
        </div>
      </article>

      {/* Card 3: Vật phẩm tặng 0đ đã kết nối */}
      <article className="bg-white rounded-2xl border border-[#EBE3D8] p-5 shadow-warm-xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#1E824C] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-4.5 h-4.5" />
          </div>

          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FDF3E1] text-[#D35400] text-[11px] font-bold">
            {kpis.freeItemsShareText}
          </span>
        </div>

        <div className="mt-4">
          <div className="font-heading font-bold text-[28px] text-[#2D241E] leading-none">
            {kpis.freeItemsConnectedCount.toLocaleString('en-US')} món
          </div>
          <p className="text-xs font-semibold text-[#2D241E] mt-2">
            Vật phẩm tặng 0đ đã kết nối
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F3EFEA] flex items-center gap-1.5 text-[11.5px] text-[#756A63]">
          <Leaf className="w-3.5 h-3.5 text-[#9E928A] shrink-0" />
          <span className="truncate">Lan tỏa văn hóa sẻ chia đồ dùng sinh viên</span>
        </div>
      </article>

      {/* Card 4: Báo cáo vi phạm đang chờ xử lý (Urgent Alert) */}
      <article
        onClick={onOpenReports}
        className={`bg-[#FDF2F2] rounded-2xl border border-[#F5C6CB] p-5 shadow-warm-xs flex flex-col justify-between transition-all ${
          onOpenReports ? 'cursor-pointer hover:shadow-warm-md' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-white border border-[#F5C6CB] text-[#C0392B] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4.5 h-4.5" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C0392B] text-white text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>Cần can thiệp ngay</span>
          </span>
        </div>

        <div className="mt-4">
          <div className="font-heading font-bold text-[28px] text-[#C0392B] leading-none">
            {kpis.pendingReportsCount} tin
          </div>
          <p className="text-xs font-semibold text-[#C0392B] mt-2">
            Báo cáo vi phạm đang chờ xử lý
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F5C6CB]/60 flex items-center gap-1.5 text-[11.5px] text-[#C0392B]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{kpis.pendingReportsNote}</span>
        </div>
      </article>
    </section>
  );
};

export default AdminKpiCards;
