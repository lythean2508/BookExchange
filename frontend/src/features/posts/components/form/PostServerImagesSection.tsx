import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import { Star, Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { PostServerImagesSectionProps } from '../../types';
import { useDeleteItemImage, useSetItemThumbnail } from '../../hooks';

export const PostServerImagesSection: React.FC<PostServerImagesSectionProps> = ({
  itemId,
  images,
  className = '',
}) => {
  const deleteImageMutation = useDeleteItemImage();
  const setThumbnailMutation = useSetItemThumbnail();

  if (!images || images.length === 0) return null;

  const isProcessing =
    deleteImageMutation.isPending || setThumbnailMutation.isPending;

  return (
    <section
      className={`bg-white rounded-2xl border border-[#EFE6DC] p-5 sm:p-6 shadow-warm-xs ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-heading font-bold text-[15px] text-[#221A14] flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#D35400]" />
            <span>Ảnh đã lưu trên hệ thống ({images.length})</span>
          </h3>
          <p className="text-[12px] text-[#756A63] mt-0.5">
            Chọn ảnh làm ảnh bìa hiển thị ngoài bảng tin hoặc xóa bớt ảnh cũ.
          </p>
        </div>
        {isProcessing && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#D35400]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Đang cập nhật...</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {images.map((img) => {
          const isThumb = Boolean(img.isThumbnail);
          return (
            <div
              key={img.imageId}
              className={`group relative rounded-xl overflow-hidden border transition-all bg-[#FAF6F0] ${
                isThumb
                  ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                  : 'border-[#E6DACD]'
              }`}
            >
              <div className="aspect-square overflow-hidden">
                <ApiImage
                  src={img.imageUrl}
                  alt={`Ảnh #${img.imageId}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {isThumb && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#D35400] text-white text-[10px] font-bold shadow-xs inline-flex items-center gap-1">
                  <Star className="w-2.5 h-2.5 fill-white" />
                  <span>Ảnh bìa</span>
                </span>
              )}

              <div className="p-2 flex items-center justify-between gap-1 bg-white border-t border-[#EFE6DC]">
                <button
                  type="button"
                  disabled={isProcessing || isThumb}
                  onClick={() =>
                    setThumbnailMutation.mutate({
                      id: itemId,
                      imageId: img.imageId,
                    })
                  }
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:cursor-default ${
                    isThumb
                      ? 'bg-[#FDF3E1] text-[#9E3D00]'
                      : 'bg-[#FAF6F0] hover:bg-[#FDF3E1] text-[#221A14] hover:text-[#D35400]'
                  }`}
                >
                  <Star
                    className={`w-3 h-3 ${
                      isThumb ? 'fill-[#D35400] text-[#D35400]' : ''
                    }`}
                  />
                  <span>{isThumb ? 'Đang dùng' : 'Đặt bìa'}</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessing || images.length <= 1}
                  onClick={() =>
                    deleteImageMutation.mutate({
                      id: itemId,
                      imageId: img.imageId,
                    })
                  }
                  title={
                    images.length <= 1
                      ? 'Cần giữ lại tối thiểu 1 ảnh'
                      : 'Xóa ảnh này'
                  }
                  className="p-1.5 rounded-lg text-[#756A63] hover:text-[#C0392B] hover:bg-[#FBECEB] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PostServerImagesSection;
