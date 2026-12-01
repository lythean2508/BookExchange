import { ArrowUpRight, PackageOpen, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ListingSectionProps } from '../../types/listingSection';
import { PostListCard } from './PostListCard';

export function ListingSection({
  id,
  eyebrow,
  title,
  description,
  items,
  isLoading,
  isError,
  onRetry,
  onViewAll,
  onSelect,
}: ListingSectionProps) {
  return (
    <section id={id} className="space-y-5" aria-label={title}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ui-eyebrow">{eyebrow}</p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-text-muted mt-2 max-w-xl">{description}</p>
        </div>
        <button type="button" onClick={onViewAll} className="ui-text-link py-2">
          Xem tất cả <ArrowUpRight size={16} />
        </button>
      </header>
      {isLoading ? (
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          aria-label="Đang tải bài đăng"
        >
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="ui-panel !p-3 space-y-3">
              <Skeleton className="aspect-[4/3] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="ui-empty ui-error">
          <p>Chưa kết nối được với danh sách bài đăng.</p>
          <button type="button" onClick={onRetry} className="ui-text-link mt-3">
            <RefreshCw size={15} /> Thử lại
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="ui-empty flex flex-col items-center gap-3">
          <PackageOpen size={28} strokeWidth={1.4} />
          <p>
            Chưa có bài đăng trong mục này. Một món đồ tốt có thể bắt đầu từ
            bạn.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {items.map((item) => (
            <PostListCard
              key={item.itemId}
              item={item}
              viewMode="grid"
              onSelect={onSelect}
              onQuickAction={onSelect}
            />
          ))}
        </div>
      )}
    </section>
  );
}
