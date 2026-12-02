import type { BrandMarkProps } from '@/types/ui/primitives';

export function BrandMark({
  compact = false,
  inverse = false,
}: BrandMarkProps) {
  return (
    <span className={`brand-mark ${inverse ? 'brand-mark-inverse' : ''}`}>
      <img
        className="brand-mark-symbol"
        src="/assets/unipass-mark.svg"
        width={44}
        height={44}
        alt=""
      />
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
