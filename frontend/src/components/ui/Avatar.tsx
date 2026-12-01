import { useState } from 'react';

export function Avatar({ name, src, className = '' }: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <span className={`inline-grid place-items-center overflow-hidden shrink-0 bg-[#E8EADC] text-[#456047] font-semibold ${className}`} aria-hidden="true">
      {src && src !== failedSrc
        ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailedSrc(src)} />
        : name.trim().charAt(0).toUpperCase() || 'U'}
    </span>
  );
}
