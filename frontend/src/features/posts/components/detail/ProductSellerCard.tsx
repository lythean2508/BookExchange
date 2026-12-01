import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Building2, CheckCircle2, ChevronRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { ProductSellerCardProps } from '@/types';

export type { ProductSellerCardProps };

export const ProductSellerCard: React.FC<ProductSellerCardProps> = ({
  seller,
  campus,
  className = '',
}) => {
  const sellerProfileState = {
    userSummary: {
      userId: seller.user_id,
      fullName: seller.full_name,
      avatar: seller.avatar || null,
      universityShort: seller.university_role,
      campusName: campus.campus_name,
      bioFaculty: seller.bio_faculty,
      verifiedEdu: false,
      completedTradesCount: seller.total_completed_trades,
    },
  };

  return (
    <div
      className={`bg-white rounded-xl border border-[#EFE6DC] p-4.5 shadow-warm-xs ${className}`}
    >
      {/* Hàng 1: Avatar, Thông tin người bán & Điểm uy tín */}
      <div className="flex items-start gap-3.5">
        {/* Avatar với Badge kiểm duyệt Verified */}
        <Link
          to={ROUTES.PROFILE.USER(seller.user_id)}
          state={sellerProfileState}
          className="relative shrink-0 group"
          title={`Xem hồ sơ & đánh giá của ${seller.full_name}`}
        >
          <ApiImage
            src={
              seller.avatar ||
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'
            }
            alt={seller.full_name}
            className="w-12 h-12 rounded-full object-cover border-2 border-[#FAF6F0] group-hover:border-[#D35400] transition-colors"
          />
          <div
            className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow-xs"
            title="Thành viên đã xác minh email"
          >
            <CheckCircle2 className="w-4 h-4 text-[#1E824C] fill-[#1E824C] stroke-white" />
          </div>
        </Link>

        {/* Thông tin chi tiết */}
        <div className="flex-1 min-w-0">
          {/* Tên & Badge Trường */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <Link
                to={ROUTES.PROFILE.USER(seller.user_id)}
                state={sellerProfileState}
                className="font-heading font-semibold text-[15px] text-[#2D241E] hover:text-[#D35400] truncate transition-colors"
              >
                {seller.full_name}
              </Link>
              {seller.university_role && (
                <span className="bg-[#E8F5E9] text-[#1E824C] text-[11px] font-bold px-2 py-0.5 rounded-full select-none shrink-0">
                  {seller.university_role}
                </span>
              )}
            </div>

            <Link
              to={ROUTES.PROFILE.USER(seller.user_id)}
              state={sellerProfileState}
              className="text-[12px] font-semibold text-[#D35400] hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Xem đánh giá</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Dòng mô tả khoa / năm học */}
          <p className="text-[12px] text-[#756A63] font-body mt-0.5 truncate">
            {seller.bio_faculty}
          </p>

          {/* Đánh giá & Uy tín */}
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <div className="flex items-center gap-1 text-[#D35400] text-[13px] font-bold">
              <Star className="w-3.5 h-3.5 fill-[#D35400] stroke-[#D35400]" />
              <span>{seller.trust_score.toFixed(1)}</span>
            </div>
            <span className="text-[12px] text-[#756A63] font-body">
              Điểm đánh giá từ các giao dịch
            </span>
          </div>
        </div>
      </div>

      {/* Hàng 2: Hộp ghi chú điểm hẹn an toàn */}
      <div className="bg-[#FAF6F0] border border-[#EFE6DC] rounded-lg p-3 mt-3.5 flex items-start gap-2.5">
        <Building2 className="w-4 h-4 text-[#D35400] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#2D241E] leading-relaxed font-body">
          <strong className="font-semibold text-[#2D241E]">
            Địa điểm hẹn nhận/đổi sách:{' '}
          </strong>
          <span>
            {campus.safe_meeting_spot ||
              `${campus.campus_name} • Hẹn tại sảnh tầng 1 hoặc căng tin để test/xem trực tiếp an toàn.`}
          </span>
        </p>
      </div>
    </div>
  );
};

export default ProductSellerCard;
