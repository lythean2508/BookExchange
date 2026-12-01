import React from 'react';
import {
  Star,
  MessageSquareWarning,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Award,
} from 'lucide-react';
import { UserReviewsListProps } from '../types';

const formatReviewDate = (isoString: string) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const UserReviewsList: React.FC<UserReviewsListProps> = ({
  reviews,
  isLoading,
  isError,
  onRetry,
  page,
  totalPages,
  onPageChange,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-white rounded-[14px] border border-[#E6DACD] p-5 animate-pulse space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-40 bg-[#EFE6DC] rounded" />
              <div className="h-4 w-24 bg-[#EFE6DC] rounded" />
            </div>
            <div className="h-3 w-full bg-[#FAF6F0] rounded" />
            <div className="h-3 w-3/4 bg-[#FAF6F0] rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-[14px] border border-[#F5C6CB] p-8 text-center flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-[#FBECEB] flex items-center justify-center">
          <MessageSquareWarning className="w-6 h-6 text-[#C0392B]" />
        </div>
        <div>
          <h3 className="font-heading font-bold text-[15px] text-[#221A14]">
            Không thể tải danh sách đánh giá
          </h3>
          <p className="text-[13px] text-[#756A63] mt-1">
            Đã có lỗi xảy ra khi kết nối máy chủ. Vui lòng thử lại.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="bg-white rounded-[14px] border border-[#E6DACD] p-10 text-center flex flex-col items-center gap-2.5">
        <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#EFE6DC] flex items-center justify-center">
          <Award className="w-6 h-6 text-[#D35400]" />
        </div>
        <h3 className="font-heading font-bold text-[16px] text-[#221A14]">
          Chưa có đánh giá nào
        </h3>
        <p className="text-[13px] text-[#756A63] max-w-md">
          Sinh viên này chưa nhận được nhận xét sau giao dịch nào. Các đánh giá sẽ tự động hiển thị sau khi giao dịch hoàn tất.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => {
        const initials = review.reviewerName
          .trim()
          .split(/\s+/)
          .slice(-2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();

        return (
          <article
            key={review.reviewId}
            className="bg-white rounded-[14px] border border-[#E6DACD] p-5 shadow-[0px_2px_8px_rgba(45,36,30,0.03)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#FDF3E1] text-[#9E3D00] border border-[#F5D7B2] font-heading font-bold text-xs flex items-center justify-center shrink-0">
                  {initials || 'SV'}
                </div>
                <div>
                  <h4 className="font-heading font-semibold text-[14px] text-[#221A14]">
                    {review.reviewerName}
                  </h4>
                  <span className="text-[11.5px] text-[#756A63]">
                    {formatReviewDate(review.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-0.5 bg-[#FAF6F0] px-2.5 py-1 rounded-full border border-[#EFE6DC]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= review.rating
                        ? 'text-[#D35400] fill-[#D35400]'
                        : 'text-[#E6DACD]'
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-heading font-bold text-[12px] text-[#221A14]">
                  {review.rating}.0
                </span>
              </div>
            </div>

            {review.comment ? (
              <p className="mt-3 text-[13.5px] text-[#2D241E] leading-relaxed">
                {review.comment}
              </p>
            ) : (
              <p className="mt-3 text-[13px] italic text-[#9E928A]">
                Người dùng đã để lại đánh giá {review.rating} sao không kèm nhận xét.
              </p>
            )}
          </article>
        );
      })}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-[12.5px] text-[#756A63]">
            Trang {page + 1} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => onPageChange(page - 1)}
              className="px-3 py-1.5 rounded-lg border border-[#E6DACD] bg-white text-[13px] font-medium text-[#221A14] hover:bg-[#FAF6F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3 py-1.5 rounded-lg border border-[#E6DACD] bg-white text-[13px] font-medium text-[#221A14] hover:bg-[#FAF6F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <span>Sau</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserReviewsList;
