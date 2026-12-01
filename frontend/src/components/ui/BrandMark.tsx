import { BookOpen } from 'lucide-react';
import type { BrandMarkProps } from '@/types/ui/primitives';

export function BrandMark({
  compact = false,
  inverse = false,
}: BrandMarkProps) {
  return (
    <span className={`brand-mark ${inverse ? 'brand-mark-inverse' : ''}`}>
      <span className="brand-mark-symbol">
        <BookOpen size={22} strokeWidth={1.8} />
      </span>
      <span>
        <span className="brand-mark-name">
          UniPass<span className="text-brand-500">.</span>
        </span>
        {!compact && (
          <span className="brand-mark-caption">Đồ cũ, hành trình mới</span>
        )}
      </span>
    </span>
  );
}
