import { validateImages } from '@/api/contracts';
import { useToast } from '@/components/feedback/Toast';
import { ApiImage } from '@/components/ui/ApiImage';
import React, { useRef, useState } from 'react';
import { UploadCloud, X, ImagePlus } from 'lucide-react';
import { ImageUploadSectionProps } from '../../types';

export const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  images,
  onAddImages,
  onRemoveImage,
  maxImages = 6,
  className = '',
}) => {
  const {showToast}=useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    try {validateImages(Array.from(files), images.length+files.length);}catch(error){showToast({type:'error',message:(error as Error).message});return;}
    const remainingSlots = maxImages - images.length;
    const selectedFiles = Array.from(files).slice(0, remainingSlots);

    const newUrls = selectedFiles.map((file) => URL.createObjectURL(file));
    onAddImages(newUrls, selectedFiles);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDropzoneClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <section
      className={`bg-white rounded-[14px] border border-border-card p-5 sm:p-6 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] transition-all ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-[#F3E9DD] text-[#9E3D00] flex items-center justify-center font-bold text-xs shrink-0 select-none">
            1
          </span>
          <h2 className="font-heading text-base sm:text-lg font-bold text-[#221A14]">
            Hình ảnh thực tế
          </h2>
        </div>
        <span className="text-xs font-medium text-[#756A63]">
          Tối đa {maxImages} ảnh
        </span>
      </div>

      <p className="text-xs sm:text-[13px] text-[#756A63] mt-2 leading-relaxed pl-0 sm:pl-8">
        Đăng tối đa 6 ảnh chụp thật rõ bìa sách, mục lục hoặc tình trạng thiết bị giúp chốt trao đổi nhanh gấp 3 lần.
      </p>

      {/* Thumbnails + Dropzone upload (flex row gap-4) */}
      <div className="flex items-center gap-3 sm:gap-4 mt-4 pl-0 sm:pl-8 overflow-x-auto no-scrollbar py-1">
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="relative w-[112px] h-[112px] rounded-xl overflow-hidden border border-[#E6DACD] bg-neutral-100 group shadow-xs shrink-0"
          >
            <ApiImage
              src={url}
              alt={idx === 0 ? 'Ảnh bìa' : idx === 1 ? 'Trang ruột' : `Ảnh ${idx + 1}`}
              className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"
            />

            {/* Tag overlay phía dưới ảnh: Bo tròn viên thuốc, nền rgba(56, 46, 40, 0.8), chữ #FFEDE4 */}
            <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-[rgba(56,46,40,0.8)] text-[#FFEDE4] text-[10px] font-medium py-0.5 px-2 rounded-full text-center backdrop-blur-xs truncate select-none">
              {idx === 0 ? 'Ảnh bìa' : idx === 1 ? 'Trang ruột' : `Chi tiết ${idx + 1}`}
            </div>

            {/* Nút xóa ảnh góc trên phải: Nền trắng tròn 24x24px, icon màu đỏ #C0392B */}
            <button
              type="button"
              onClick={() => onRemoveImage(idx)}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white text-[#C0392B] hover:bg-[#C0392B] hover:text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              title="Xóa ảnh này"
              aria-label={`Xóa ảnh ${idx + 1}`}
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        ))}

        {/* Ô Dropzone upload: 112x112px, nền kem vàng rgba(253, 243, 225, 0.7), viền đứt nét nhẹ */}
        {images.length < maxImages && (
          <div
            onClick={handleDropzoneClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`w-[112px] h-[112px] rounded-xl border border-dashed transition-all flex flex-col items-center justify-center gap-1 cursor-pointer text-center p-2 group shrink-0 select-none ${
              isDragging
                ? 'border-[#9E3D00] bg-[#FDF3E1] scale-102'
                : 'border-[#E6DACD] bg-[rgba(253,243,225,0.7)] hover:bg-[#FDF3E1]'
            }`}
          >
            <UploadCloud className="w-5 h-5 text-[#9E3D00] group-hover:scale-110 transition-transform stroke-[2.2]" />
            <span className="text-[12px] font-bold text-[#9E3D00]">
              Tải ảnh lên
            </span>
            <span className="text-[10px] text-[#756A63]">
              PNG, JPG &lt; 5MB
            </span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {images.length === 0 && (
        <p className="text-xs text-red-600 mt-2 pl-0 sm:pl-8 flex items-center gap-1">
          <ImagePlus className="w-3.5 h-3.5" />
          Vui lòng thêm ít nhất 1 ảnh thực tế của món đồ.
        </p>
      )}
    </section>
  );
};
