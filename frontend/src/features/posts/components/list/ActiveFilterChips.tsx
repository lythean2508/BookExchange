import React from 'react';
import { X } from 'lucide-react';

import { ActiveFilterChipsProps } from '../../types';

export const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  chips,
  onClearAll,
  className = '',
}) => {
  if (chips.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-2 text-xs font-body ${className}`}
      aria-label="Các bộ lọc đang áp dụng"
    >
      <span className="text-[#756A63] font-medium mr-0.5">Đang lọc:</span>

      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF3E1] border border-[#F5D7B2] text-[#9E3D00] font-semibold hover:bg-[#FBE4C2] transition-colors cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="w-3 h-3 stroke-[2.5]" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-semibold text-[#756A63] hover:text-[#D35400] underline underline-offset-2 ml-1 cursor-pointer transition-colors"
      >
        Xóa tất cả
      </button>
    </div>
  );
};

export default ActiveFilterChips;
