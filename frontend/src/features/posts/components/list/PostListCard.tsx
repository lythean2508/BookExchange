import { MapPin, Star, ArrowUpRight, Gift, Repeat } from 'lucide-react';
import { ApiImage } from '@/components/ui/ApiImage';
import { formatCurrency } from '@/utils/formatCurrency';
import type { PostListCardProps } from '../../types';

export function PostListCard({
  item,
  viewMode = 'grid',
  onSelect,
  onQuickAction,
  className = '',
}: PostListCardProps) {
  const image =
    item.images?.find((image) => image.isThumbnail) || item.images?.[0];
  const giveaway = item.type === 'GIVEAWAY',
    exchange = item.type === 'EXCHANGE';
  const label = giveaway ? 'Tặng 0đ' : exchange ? 'Trao đổi' : 'Bán lại';
  const seller = item.author?.fullName || 'Thành viên UniPass';
  const price = giveaway
    ? 'Miễn phí'
    : exchange
      ? 'Đổi ngang'
      : formatCurrency(item.price ?? 0);
  return (
    <article
      className={`listing-card ${viewMode === 'list' ? 'listing-card-list' : ''} ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`Xem ${item.title}`}
        className="listing-card-image group"
      >
        <ApiImage
          src={image?.imageUrl || '/placeholder.svg'}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span
          className={`listing-badge ${giveaway ? 'listing-badge-gift' : exchange ? 'listing-badge-exchange' : ''}`}
        >
          {giveaway ? (
            <Gift size={12} />
          ) : exchange ? (
            <Repeat size={12} />
          ) : null}
          {label}
        </span>
        {item.itemCondition != null && (
          <span className="listing-condition">Mới {item.itemCondition}%</span>
        )}
      </button>
      <div className="listing-card-body">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] text-text-muted truncate">
            {item.category || 'Đồ dùng học tập'}
            {item.courseCode ? ` · ${item.courseCode}` : ''}
          </p>
          <h3>
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="text-left hover:text-brand-700 line-clamp-2 mt-2 font-semibold text-[13px] sm:text-sm leading-relaxed"
            >
              {item.title}
            </button>
          </h3>
          <p
            className={`listing-price ${giveaway || exchange ? 'text-secondary-600' : 'text-brand-700'}`}
          >
            {price}
          </p>
          {exchange && (
            <p className="text-[11px] text-text-muted line-clamp-1 mt-1">
              Cần đổi: {item.desiredExchange || 'Thống nhất cùng người đăng'}
            </p>
          )}
        </div>
        <div className="listing-card-bottom">
          <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted">
            <span className="truncate flex items-center gap-1">
              <MapPin size={12} className="shrink-0" />
              {item.campusName || 'Chưa có cơ sở'}
            </span>
            <span className="flex items-center gap-1 shrink-0">
              <Star size={11} className="text-accent-500" />
              {(item.author?.trustScore ?? 0).toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border-card">
            <span className="w-6 h-6 rounded-full bg-surface-muted grid place-items-center text-[10px] font-bold shrink-0">
              {seller.charAt(0)}
            </span>
            <span className="truncate text-[11px] text-text-muted">
              {seller}
            </span>
            <button
              type="button"
              onClick={() => onQuickAction(item)}
              className="ml-auto p-1.5 rounded-lg text-brand-700 hover:bg-brand-50 shrink-0"
              aria-label={`${giveaway ? 'Xin nhận' : exchange ? 'Đề xuất đổi' : 'Liên hệ mua'} ${item.title}`}
            >
              <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
export default PostListCard;
