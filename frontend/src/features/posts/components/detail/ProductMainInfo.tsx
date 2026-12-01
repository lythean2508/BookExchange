import React from 'react';
import {
  MapPin,
  GraduationCap,
  RefreshCw,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowLeftRight,
  MessageSquareText,
  Gift,
  FileText,
} from 'lucide-react';
import type { ProductMainInfoProps } from '@/types';

export type { ProductMainInfoProps };

export const ProductMainInfo: React.FC<ProductMainInfoProps> = ({
  product,
  onMakeBarterOffer,
  onSendMessage,
  className = '',
}) => {
  const isExchangeAllowed =
    true;

  const formatPrice = (val: number | null) => {
    if (val === null || val === undefined) return 'Trao đổi';
    return `${val.toLocaleString('vi-VN')} đ`;
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* 1. DÒNG BADGES PHÂN LOẠI TRÊN CÙNG */}
      <div className="flex items-center gap-2.5 flex-wrap mb-3">
        {/* Badge 1: Hình thức */}
        {product.trade_type === 'EXCHANGE' ? (
          <span className="bg-[#1E824C] text-white text-[12px] font-semibold px-3 py-1 rounded-full flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />
            <span>Đổi đồ / Giao lưu</span>
          </span>
        ) : product.trade_type === 'GIVEAWAY' ? (
          <span className="bg-[#1E824C] text-white text-[12px] font-semibold px-3 py-1 rounded-full flex items-center gap-1">
            <Gift className="w-3.5 h-3.5" />
            <span>Tặng 0đ</span>
          </span>
        ) : (
          <span className="bg-[#D35400] text-white text-[12px] font-semibold px-3 py-1 rounded-full">
            Pass rẻ
          </span>
        )}

        {/* Badge 2: Khuôn viên */}
        <span className="text-[13px] text-[#756A63] flex items-center gap-1 font-body">
          <MapPin className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
          <span>{product.campus.campus_name}</span>
        </span>

        {/* Badge 3: Trường học */}
        {product.subject?.faculty_university && (
          <span className="text-[13px] text-[#756A63] flex items-center gap-1 font-body">
            <GraduationCap className="w-3.5 h-3.5 text-[#756A63] shrink-0" />
            <span>{product.subject.faculty_university}</span>
          </span>
        )}
      </div>

      {/* 2. TIÊU ĐỀ SẢN PHẨM */}
      <h1 className="font-heading font-bold text-[26px] sm:text-[30px] md:text-[32px] text-[#2D241E] leading-tight mb-3 tracking-tight">
        {product.title}
      </h1>

      {/* 3. GIÁ BÁN & NHU CẦU TRAO ĐỔI */}
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap my-1 py-1">
        <div className="flex items-baseline gap-2">
          <span className="font-heading font-bold text-[28px] sm:text-[32px] text-[#9E3D00]">
            {product.trade_type === 'GIVEAWAY'
              ? '0 đ (Tặng 0đ)'
              : formatPrice(product.price)}
          </span>
          {product.original_price && product.original_price > (product.price || 0) && (
            <span className="text-[14px] text-[#756A63] line-through font-body">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        {product.desired_exchange && (
          <>
            <span className="hidden sm:inline text-[#E6DACD] font-light">|</span>
            <div className="flex items-center gap-1.5 text-[14px] sm:text-[15px] font-medium text-[#2D241E]">
              <RefreshCw className="w-4 h-4 text-[#1E824C] shrink-0 stroke-[2.2]" />
              <span>hoặc {product.desired_exchange}</span>
            </div>
          </>
        )}
      </div>

      {/* 4. DÒNG SIÊU DỮ LIỆU MÔN HỌC (Academic Meta) */}
      <div className="text-[13px] text-[#756A63] flex flex-wrap items-center gap-4 py-2.5 border-y border-[#EFE6DC] my-4 font-body">
        {product.subject?.subject_code && (
          <span className="flex items-center gap-1">
            <span>Mã môn:</span>
            <strong className="text-[#2D241E] font-semibold font-mono">
              {product.subject.subject_code}
            </strong>
          </span>
        )}

        {product.subject?.faculty_university && (
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#D35400]" />
            <span>{product.subject.faculty_university}</span>
          </span>
        )}

        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#756A63]" />
          <span>Đã đăng: {product.created_at}</span>
        </span>
      </div>

      {/* 5. KHUNG CHI TIẾT & TÌNH TRẠNG SÁCH */}
      <div className="bg-[#FDFBF7] rounded-xl p-4 mb-6 border border-[#EFE6DC]">
        <h2 className="font-heading font-semibold text-[14px] text-[#2D241E] mb-2 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[#D35400]" />
          <span>Chi tiết &amp; Tình trạng sách:</span>
        </h2>

        <ul className="space-y-2 text-[13px] sm:text-[13.5px] text-[#2D241E] font-body leading-relaxed">
          {product.condition_notes.map((note, index) => (
            <li key={index} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1E824C] shrink-0 mt-0.5 stroke-[2.2]" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 6. CỤM 2 NÚT HÀNH ĐỘNG CHÍNH (Main CTAs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-6">
        {/* Nút 1: Gửi đề xuất */}
        <button
          type="button"
          onClick={onMakeBarterOffer}
          disabled={!isExchangeAllowed}
          className={`h-[48px] px-5 rounded-[12px] font-heading font-bold text-[14px] sm:text-[15px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-warm-xs ${
            isExchangeAllowed
              ? 'bg-[#1E824C] hover:bg-[#16683C] text-white hover-lift active:scale-98'
              : 'bg-[#C8E6C9] text-white/80 cursor-not-allowed opacity-60'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4 stroke-[2.5]" />
          <span>Gửi đề xuất</span>
        </button>

        {/* Nút 2: Nhắn tin trao đổi */}
        <button
          type="button"
          onClick={onSendMessage}
          className="h-[48px] px-5 rounded-[12px] bg-[#9E3D00] hover:bg-[#853300] text-white font-heading font-bold text-[14px] sm:text-[15px] flex items-center justify-center gap-2 shadow-warm-xs hover-lift transition-all active:scale-98 cursor-pointer"
        >
          <MessageSquareText className="w-4 h-4 stroke-[2.5]" />
          <span>Nhắn tin trao đổi</span>
        </button>
      </div>
    </div>
  );
};

export default ProductMainInfo;
