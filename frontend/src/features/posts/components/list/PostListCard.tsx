import { ApiImage } from '@/components/ui/ApiImage';
import React, { useMemo } from 'react';
import {
  MapPin,
  Star,
  HeartHandshake,
  Repeat,
  MessageSquareText,
} from 'lucide-react';

import { formatCurrency } from '@/utils/formatCurrency';

import { PostListCardProps } from '../../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';

export const PostListCard: React.FC<PostListCardProps> = ({
  item,
  viewMode = 'grid',
  onSelect,
  onQuickAction,
  className = '',
}) => {
  const thumbnailUrl = useMemo(() => {
    const thumb = item.images?.find((img) => img.isThumbnail) || item.images?.[0];
    return thumb?.imageUrl || FALLBACK_IMAGE;
  }, [item.images]);

  const sellerName = item.author?.fullName || 'Sinh viên UniPass';
  const sellerInitial = sellerName.trim().charAt(0).toUpperCase() || 'S';
  const sellerSchool = item.author?.universityShort || 'ĐHQG';
  const sellerScore = (item.author?.trustScore ?? 0).toFixed(1);
  const locationText = item.campusName || 'Chưa có cơ sở';
  const conditionText = item.itemCondition != null
    ? `Mới ${item.itemCondition}%`
    : 'Chưa ghi nhận';

  const isGiveaway = item.type === 'GIVEAWAY';
  const isExchange = item.type === 'EXCHANGE';

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAction(item);
  };

  const renderTopBadge = () => {
    if (isGiveaway) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E824C] text-white text-[10.5px] font-bold tracking-wide shadow-warm-xs">
          TẶNG 0Đ
        </span>
      );
    }
    if (isExchange) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#16A085] text-white text-[10.5px] font-bold tracking-wide shadow-warm-xs">
          ĐỔI ĐỒ
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-[#E67E22] text-white text-[10.5px] font-bold tracking-wide shadow-warm-xs">
        PASS RẺ
      </span>
    );
  };

  const renderPriceOrExchange = () => {
    if (isGiveaway) {
      return (
        <div className="flex items-baseline gap-2 mt-2 flex-wrap">
          <span className="font-heading font-bold text-[15px] text-[#1E824C]">
            0 VNĐ
          </span>
          {item.originalPrice && item.originalPrice > 0 ? (
            <span className="text-[11.5px] text-[#9E928A] line-through">
              {formatCurrency(item.originalPrice)}
            </span>
          ) : item.conditionNote ? (
            <span className="text-[11px] font-medium text-[#1E824C] bg-[#E8F5E9] px-1.5 py-0.5 rounded">
              {item.conditionNote}
            </span>
          ) : null}
        </div>
      );
    }

    if (isExchange) {
      return (
        <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-[#FDF3E1]/70 border border-dashed border-[#E6DACD] flex items-center gap-1.5 text-[11.5px] text-[#9E3D00] font-medium">
          <Repeat className="w-3.5 h-3.5 shrink-0 text-[#D35400]" />
          <span className="truncate">
            Đổi: {item.desiredExchange || 'Tài liệu tương đương'}
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-baseline gap-2 mt-2 flex-wrap">
        <span className="font-heading font-bold text-[16px] text-[#D35400]">
          {formatCurrency(item.price ?? 0)}
        </span>
        {item.originalPrice && item.originalPrice > (item.price ?? 0) && (
          <span className="text-[11.5px] text-[#9E928A] line-through">
            {formatCurrency(item.originalPrice)}
          </span>
        )}
      </div>
    );
  };

  const renderActionButton = (fullWidth = true) => {
    const widthClass = fullWidth ? 'w-full' : 'px-4 shrink-0';

    if (isGiveaway) {
      return (
        <button
          type="button"
          onClick={handleActionClick}
          className={`${widthClass} h-[34px] rounded-xl bg-[#1E824C] hover:bg-[#16683C] active:scale-98 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-warm-xs`}
        >
          <HeartHandshake className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Nhận tặng đồ</span>
        </button>
      );
    }

    if (isExchange) {
      return (
        <button
          type="button"
          onClick={handleActionClick}
          className={`${widthClass} h-[34px] rounded-xl bg-[#F2FBF5] border border-[#1E824C]/40 hover:bg-[#E8F5E9] hover:border-[#1E824C] active:scale-98 text-[#1E824C] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer`}
        >
          <Repeat className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Gửi đề xuất đổi</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleActionClick}
        className={`${widthClass} h-[34px] rounded-xl bg-[#D35400] hover:bg-[#B94600] active:scale-98 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-warm-xs`}
      >
        <MessageSquareText className="w-3.5 h-3.5 stroke-[2.2]" />
        <span>Nhắn tin trao đổi</span>
      </button>
    );
  };

  if (viewMode === 'list') {
    return (
      <article
        onClick={() => onSelect(item)}
        className={`group bg-white border border-[#EBE3D8] rounded-2xl overflow-hidden shadow-warm-xs hover:shadow-warm-md hover-lift transition-all flex flex-col sm:flex-row cursor-pointer font-body ${className}`}
      >
        {/* Thumbnail */}
        <div className="relative w-full sm:w-52 aspect-[4/3] sm:aspect-auto sm:h-auto shrink-0 overflow-hidden bg-[#F3E9DD]">
          <ApiImage
            src={thumbnailUrl}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2.5 left-2.5">{renderTopBadge()}</div>
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#2D241E]/75 text-white text-[10.5px] font-medium backdrop-blur-xs">
            {conditionText}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-heading font-bold text-[15px] text-[#2D241E] line-clamp-1 group-hover:text-[#D35400] transition-colors">
              {item.title}
            </h3>
            <p className="text-xs text-[#756A63] line-clamp-2 mt-1 leading-relaxed">
              {item.description}
            </p>
            {renderPriceOrExchange()}
          </div>

          <div className="pt-2.5 border-t border-[#F3EFEA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs text-[#756A63] flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#F3E9DD] text-[#D35400] text-[10px] font-bold flex items-center justify-center">
                  {sellerInitial}
                </span>
                <span className="font-medium text-[#2D241E]">
                  {sellerName} ({sellerSchool})
                </span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-[#D35400]">
                  <Star className="w-3 h-3 fill-[#E67E22] text-[#E67E22]" />
                  {sellerScore}
                </span>
              </div>

              <div className="flex items-center gap-1 text-[11.5px]">
                <MapPin className="w-3.5 h-3.5 text-[#9E928A]" />
                <span>{locationText}</span>
              </div>
            </div>

            {renderActionButton(false)}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(item)}
      className={`group bg-white border border-[#EBE3D8] rounded-2xl overflow-hidden shadow-warm-xs hover:shadow-warm-md hover-lift transition-all flex flex-col justify-between cursor-pointer font-body ${className}`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3E9DD]">
        <ApiImage
          src={thumbnailUrl}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5">{renderTopBadge()}</div>
        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#2D241E]/75 text-white text-[10.5px] font-medium backdrop-blur-xs">
          {conditionText}
        </span>
      </div>

      {/* Body */}
      <div className="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          <h3
            title={item.title}
            className="font-heading font-bold text-[13.5px] text-[#2D241E] line-clamp-2 min-h-[38px] leading-snug group-hover:text-[#D35400] transition-colors"
          >
            {item.title}
          </h3>

          {renderPriceOrExchange()}
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F3EFEA]">
          <div className="flex items-center justify-between gap-1.5 text-[11.5px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 rounded-full bg-[#F3E9DD] text-[#D35400] text-[10px] font-bold flex items-center justify-center shrink-0">
                {sellerInitial}
              </span>
              <span className="font-medium text-[#2D241E] truncate">
                {sellerName} ({sellerSchool})
              </span>
            </div>

            <span className="inline-flex items-center gap-0.5 font-semibold text-[#D35400] shrink-0">
              <Star className="w-3 h-3 fill-[#E67E22] text-[#E67E22]" />
              {sellerScore}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-[#756A63] mt-1.5 truncate">
            <MapPin className="w-3 h-3 text-[#9E928A] shrink-0" />
            <span className="truncate">{locationText}</span>
          </div>

          <div className="mt-3">{renderActionButton(true)}</div>
        </div>
      </div>
    </article>
  );
};

export default PostListCard;
