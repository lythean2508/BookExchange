import React from 'react';
import { Check } from 'lucide-react';
import { ConditionOption, ItemConditionSectionProps } from '../../types';

const CONDITION_OPTIONS: readonly ConditionOption[] = [
  {
    key: 'NEW_100',
    title: 'Mới 100%',
    desc: 'Chưa viết chữ',
    percent: 100,
  },
  {
    key: 'LIKE_NEW_95',
    title: 'Mới 95%',
    desc: 'Gần như mới',
    percent: 95,
  },
  {
    key: 'GOOD_90',
    title: 'Mới 90%',
    desc: 'Ghi chú ít',
    percent: 90,
  },
  {
    key: 'FAIR_80',
    title: 'Mới 80%',
    desc: 'Có highlight',
    percent: 80,
  },
  {
    key: 'OLD_70',
    title: 'Dưới 70%',
    desc: 'Sờn gáy / cũ',
    percent: 70,
  },
] as const;

export const ItemConditionSection: React.FC<ItemConditionSectionProps> = ({
  condition,
  onConditionChange,
  className = '',
}) => {
  return (
    <section
      className={`bg-white rounded-[14px] border border-border-card p-5 sm:p-6 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] transition-all ${className}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-[#F3E9DD] text-[#9E3D00] flex items-center justify-center font-bold text-xs shrink-0 select-none">
          3
        </span>
        <h2 className="font-heading text-base sm:text-lg font-bold text-[#221A14]">
          Tình trạng thực tế
        </h2>
      </div>

      <p className="text-xs sm:text-[13px] text-[#756A63] mt-2 leading-relaxed pl-0 sm:pl-8">
        Đánh giá trung thực giúp bạn giữ trọn vẹn điểm uy tín sinh viên và tránh khiếu nại tại điểm hẹn.
      </p>

      {/* 5 Segmented Cards (Kích thước ~120x58px, padding 12px, bo góc 12px) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4 pl-0 sm:pl-8">
        {CONDITION_OPTIONS.map((opt) => {
          const isSelected =
            condition === opt.key ||
            (opt.key === 'NEW_100' && condition === 'NEW') ||
            (opt.key === 'LIKE_NEW_95' && condition === 'LIKE_NEW_99') ||
            (opt.key === 'OLD_70' && condition === 'OLD');

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onConditionChange(opt.key, opt.percent)}
              className={`relative rounded-xl p-3 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[58px] ${
                isSelected
                  ? 'bg-[#FDF3E1] border-2 border-[#9E3D00] shadow-xs'
                  : 'bg-[rgba(243,233,221,0.6)] border border-transparent hover:bg-[rgba(243,233,221,0.9)]'
              }`}
            >
              {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#9E3D00] text-white flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              )}

              <span
                className={`text-[12px] ${
                  isSelected ? 'font-bold text-[#9E3D00]' : 'font-semibold text-[#221A14]'
                }`}
              >
                {opt.title}
              </span>
              <span
                className={`text-[11px] mt-0.5 ${
                  isSelected ? 'text-[#594238] font-medium' : 'text-[#756A63]'
                }`}
              >
                {opt.desc}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
