import { ApiImage } from '@/components/ui/ApiImage';
import React, { useState } from 'react';
import {
  Maximize2,
  Copy,
  Flag,
  Share2,
  X,
} from 'lucide-react';
import type { ProductGalleryProps } from '@/types';
import { useToast } from '@/components/feedback/Toast';
import { ReportItemModal } from './ReportItemModal';

export type { ProductGalleryProps };

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  itemCondition,
  itemTitle,
  onReportItem,
  product,
  className = '',
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const { showToast } = useToast();

  const currentImage = images[selectedImageIndex] || images[0];

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      showToast({
        type: 'success',
        message: '📋 Đã sao chép liên kết bài đăng vào bộ nhớ tạm!',
      });
    } catch {
      showToast({
        type: 'info',
        message: 'Đã lưu đường dẫn liên kết!',
      });
    }
  };

  const handleOpenReport = () => {
    if (onReportItem) {
      onReportItem();
    } else {
      setIsReportModalOpen(true);
    }
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* 1. KHUNG ẢNH CHÍNH (Main Image Display) */}
      <div className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#EFE6DC] bg-[#FAF6F0] group shadow-warm-xs">
        <ApiImage
          src={currentImage?.image_url}
          alt={currentImage?.label || itemTitle}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
        />

        {/* Badge độ mới góc trên bên trái */}
        <div className="absolute top-3.5 left-3.5 bg-[rgba(45,36,30,0.75)] backdrop-blur-sm text-white text-[12px] font-medium px-3 py-1 flex items-center gap-1.5 rounded-full select-none shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#1E824C] shrink-0" />
          <span>{itemCondition}</span>
        </div>

        {/* Nút phóng to ảnh góc dưới bên phải */}
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          className="absolute bottom-3.5 right-3.5 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-[#756A63] hover:text-[#D35400] transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Phóng to ảnh"
          aria-label="Phóng to ảnh"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* 2. DANH SÁCH THUMBNAIL (3 ảnh phụ bên dưới) */}
      <div className="grid grid-cols-3 gap-3 mt-3">
        {images.map((img, idx) => {
          const isSelected = idx === selectedImageIndex;

          return (
            <button
              key={img.image_id || idx}
              type="button"
              onClick={() => setSelectedImageIndex(idx)}
              className={`relative h-[85px] rounded-xl overflow-hidden border bg-neutral-100 transition-all cursor-pointer group select-none text-left ${
                isSelected
                  ? 'ring-2 ring-[#D35400] border-transparent shadow-xs scale-101'
                  : 'border-[#EFE6DC] hover:border-[#D35400]/50'
              }`}
            >
              <ApiImage
                src={img.image_url}
                alt={img.label}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />

              {/* Nhãn tag nhỏ mờ nằm ở góc dưới */}
              <div className="absolute bottom-1 left-1 right-1 bg-[rgba(45,36,30,0.7)] text-white text-[10px] font-medium py-0.5 px-1 rounded text-center truncate backdrop-blur-2xs">
                {img.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. THANH TIỆN ÍCH XÃ HỘI BÊN DƯỚI GALLERY (Social Utility Bar) */}
      <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#756A63] border-t border-[#EFE6DC] mt-4 font-body">
        {/* Bên trái: Chia sẻ & Sao chép link */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="flex items-center gap-1.5 text-[#2D241E] font-medium">
            <Share2 className="w-3.5 h-3.5 text-[#D35400]" />
            <span>Chia sẻ cho bạn cùng phòng</span>
          </span>

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#EFE6DC] hover:border-[#D35400]/50 hover:text-[#D35400] transition-colors cursor-pointer active:scale-95 text-xs font-semibold"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Sao chép link</span>
          </button>
        </div>

        {/* Bên phải: Nút Báo cáo tin */}
        <button
          type="button"
          onClick={handleOpenReport}
          className="flex items-center gap-1.5 hover:text-[#C0392B] transition-colors cursor-pointer text-xs font-semibold py-1"
        >
          <Flag className="w-3.5 h-3.5 text-[#C0392B]" />
          <span>Báo cáo tin</span>
        </button>
      </div>

      {/* LIGHTBOX MODAL: Phóng to ảnh */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in-0 duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute -top-12 right-0 text-white hover:text-[#D35400] transition-colors p-1"
              aria-label="Đóng ảnh"
            >
              <X className="w-7 h-7" />
            </button>
            <ApiImage
              src={currentImage?.image_url}
              alt={currentImage?.label || itemTitle}
              className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <p className="text-white text-sm mt-3 font-body">
              {currentImage?.label} — {itemTitle}
            </p>
          </div>
        </div>
      )}

      {/* MODAL BÁO CÁO BÀI ĐĂNG VI PHẠM */}
      <ReportItemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        product={
          product || {
            item_id: 1,
            title: itemTitle,
            price: 45000,
            seller_name: 'Nguyễn Văn An',
            campus_name: 'KTX Khu B, ĐHQG',
          }
        }
      />
    </div>
  );
};

export default ProductGallery;
