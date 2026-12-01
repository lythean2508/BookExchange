import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, RefreshCw } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { NearbyRecommendationsProps } from '@/types';
import { mockNearbyRecommendations } from '@/mocks/data/ui/productDetail';

export type { NearbyRecommendationsProps };

export const NearbyRecommendations: React.FC<NearbyRecommendationsProps> = ({
  items = mockNearbyRecommendations,
  campusName = 'KTX Khu B',
  onExploreMore,
  onSelectItem,
  className = '',
}) => {
  const getBadgeBg = (badge_color?: 'green' | 'orange' | 'red') => {
    switch (badge_color) {
      case 'green':
        return 'bg-[#1E824C] text-white';
      case 'red':
        return 'bg-[#C0392B] text-white';
      case 'orange':
      default:
        return 'bg-[#D35400] text-white';
    }
  };

  const formatPrice = (price: number | null) => {
    if (price === 0) return '0 đ';
    if (!price) return null;
    return `${price.toLocaleString('vi-VN')} đ`;
  };

  return (
    <section className={`mt-12 mb-8 ${className}`}>
      {/* Tiêu đề khối & link xem thêm */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <span className="text-[12px] font-bold tracking-wider text-[#D35400] uppercase block mb-1 font-body">
            GỢI Ý GẦN BẠN
          </span>
          <h2 className="font-heading font-bold text-[20px] sm:text-[22px] text-[#2D241E]">
            Giáo trình &amp; Đồ dùng cùng khuôn viên {campusName}
          </h2>
        </div>

        {onExploreMore ? (
          <button
            type="button"
            onClick={onExploreMore}
            className="text-[13px] font-semibold text-[#D35400] hover:text-[#9E3D00] hover:underline flex items-center gap-1 self-start sm:self-auto transition-colors cursor-pointer"
          >
            <span>Xem bài đăng tại {campusName}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            to={`${ROUTES.POSTS.LIST}?campus=${encodeURIComponent(campusName)}`}
            className="text-[13px] font-semibold text-[#D35400] hover:text-[#9E3D00] hover:underline flex items-center gap-1 self-start sm:self-auto transition-colors"
          >
            <span>Xem bài đăng tại {campusName}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Grid 4 sản phẩm */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        {items.map((item) => (
          <div
            key={item.item_id}
            onClick={() => onSelectItem?.(item.item_id)}
            className="group bg-white rounded-xl border border-[#EFE6DC] overflow-hidden hover:-translate-y-1 hover:shadow-warm-sm transition-all duration-200 flex flex-col cursor-pointer select-none"
          >
            <Link
              to={ROUTES.POSTS.DETAIL(item.item_id)}
              className="flex flex-col h-full"
            >
              {/* Hình ảnh sản phẩm */}
              <div className="relative h-[165px] w-full bg-[#FAF6F0] overflow-hidden shrink-0">
                <ApiImage
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Badge loại tin (Tặng 0đ, Pass rẻ, Đổi đồ...) */}
                <div
                  className={`absolute top-2.5 left-2.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs ${getBadgeBg(
                    item.badge_color
                  )}`}
                >
                  {item.badge_label}
                </div>

                {/* Badge độ mới nếu có */}
                {item.condition_badge && (
                  <div className="absolute top-2.5 right-2.5 bg-black/65 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                    {item.condition_badge}
                  </div>
                )}
              </div>

              {/* Nội dung chi tiết */}
              <div className="p-3.5 flex flex-col flex-1 justify-between">
                <div>
                  {/* Tiêu đề 2 dòng */}
                  <h3 className="font-heading font-semibold text-[13.5px] text-[#2D241E] line-clamp-2 leading-snug group-hover:text-[#D35400] transition-colors mb-2">
                    {item.title}
                  </h3>

                  {/* Giá bán / Đổi đồ */}
                  <div className="flex items-baseline gap-1.5 flex-wrap min-h-[22px]">
                    {item.trade_type === 'GIVEAWAY' || item.price === 0 ? (
                      <span className="font-heading font-bold text-[15px] text-[#1E824C]">
                        0 đ (Tặng 0đ)
                      </span>
                    ) : item.trade_type === 'EXCHANGE' ? (
                      <span className="font-body text-[12.5px] font-semibold text-[#1E824C] flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 shrink-0 stroke-[2.2]" />
                        <span className="truncate">
                          {item.desired_exchange || 'Giao lưu / Đổi đồ'}
                        </span>
                      </span>
                    ) : (
                      <>
                        <span className="font-heading font-bold text-[15px] text-[#9E3D00]">
                          {formatPrice(item.price)}
                        </span>
                        {item.original_price &&
                          item.original_price > (item.price || 0) && (
                            <span className="text-[11px] text-[#756A63] line-through font-body">
                              {formatPrice(item.original_price)}
                            </span>
                          )}
                      </>
                    )}
                  </div>
                </div>

                {/* Địa điểm */}
                <div className="flex items-center gap-1 text-[11.5px] text-[#756A63] font-body mt-3 pt-2.5 border-t border-[#FAF6F0] truncate">
                  <MapPin className="w-3 h-3 text-[#D35400] shrink-0" />
                  <span className="truncate">{item.location}</span>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
};

export default NearbyRecommendations;
