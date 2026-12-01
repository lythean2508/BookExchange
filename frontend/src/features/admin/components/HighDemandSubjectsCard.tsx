import React from 'react';

import { HighDemandSubjectsCardProps } from '../types';

export const HighDemandSubjectsCard: React.FC<HighDemandSubjectsCardProps> = ({
  semesterLabel,
  subjects,
  className = '',
}) => {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 sm:p-6 shadow-warm-xs flex flex-col font-body ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#EFE6DC]">
        <div>
          <h3 className="font-heading font-bold text-base sm:text-[17px] text-[#2D241E]">
            Môn học có nhu cầu sách cao
          </h3>
          <p className="text-xs text-[#756A63] mt-0.5">
            Theo mã môn được tìm kiếm &amp; pass nhiều nhất
          </p>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E6DACD] text-[11px] font-semibold text-[#756A63] shrink-0">
          {semesterLabel}
        </span>
      </div>

      {/* Subjects Progress List */}
      <div className="mt-5 space-y-5 flex-1">
        {subjects.map((subject) => (
          <div key={subject.courseCode} className="space-y-2">
            <div className="flex items-start justify-between gap-3 text-xs">
              <span className="font-semibold text-[#2D241E] leading-snug">
                [{subject.courseCode}] {subject.title}
              </span>
              <span className="font-bold text-[#B94A16] whitespace-nowrap shrink-0">
                {subject.searches} lượt • {subject.liquidityPercent}% thanh khoản
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#F3E9DD] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#B94A16] transition-all duration-500"
                style={{ width: `${Math.min(100, subject.liquidityPercent)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HighDemandSubjectsCard;
