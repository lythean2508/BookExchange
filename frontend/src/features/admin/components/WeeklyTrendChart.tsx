import React, { useMemo, useState } from 'react';

import { WeeklyTrendChartProps } from '../types';

export const WeeklyTrendChart: React.FC<WeeklyTrendChartProps> = ({
  rangeLabel,
  newPostsTotal,
  completedTradesTotal,
  data,
  className = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxValue = useMemo(() => {
    const highest = Math.max(
      ...data.flatMap((d) => [d.newPosts, d.completedTrades]),
      10
    );
    return Math.ceil(highest * 1.15);
  }, [data]);

  const svgWidth = 640;
  const svgHeight = 220;
  const paddingX = 42;
  const paddingTop = 26;
  const paddingBottom = 16;
  const plotHeight = svgHeight - paddingTop - paddingBottom;
  const stepX =
    data.length > 0 ? (svgWidth - paddingX * 2) / data.length : svgWidth;

  const linePoints = useMemo(() => {
    return data.map((point, idx) => {
      const groupCenterX = paddingX + stepX * idx + stepX / 2;
      const greenBarCenterX = groupCenterX + 10;
      const greenHeight = (point.completedTrades / maxValue) * plotHeight;
      const y = paddingTop + (plotHeight - greenHeight);
      return {
        x: greenBarCenterX,
        y,
        point,
      };
    });
  }, [data, maxValue, plotHeight, stepX]);

  const polylinePath = useMemo(
    () => linePoints.map((p) => `${p.x},${p.y}`).join(' '),
    [linePoints]
  );

  return (
    <section
      className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 sm:p-6 shadow-warm-xs flex flex-col justify-between font-body ${className}`}
    >
      {/* Header & Legend */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading font-bold text-base sm:text-[17px] text-[#2D241E]">
            Xu hướng đăng tin &amp; Giao dịch hoàn tất
          </h3>
          <p className="text-xs text-[#756A63] mt-0.5">{rangeLabel}</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#2D241E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B94A16]" />
            <span>Tin mới ({newPostsTotal.toLocaleString('en-US')})</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F6B3E]" />
            <span>Đã đổi ({completedTradesTotal.toLocaleString('en-US')})</span>
          </span>
        </div>
      </div>

      {/* Chart Area */}
      <div className="mt-5 rounded-2xl bg-[#FAF6F0]/75 border border-[#EFE6DC]/70 p-4 relative">
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="absolute top-3 right-4 z-10 bg-white border border-[#E6DACD] rounded-xl px-3 py-1.5 shadow-warm-sm text-[11px] flex items-center gap-3">
            <strong className="text-[#2D241E]">{data[hoveredIdx].label}</strong>
            <span className="text-[#B94A16] font-bold">
              Tin mới: {data[hoveredIdx].newPosts}
            </span>
            <span className="text-[#0F6B3E] font-bold">
              Đã đổi: {data[hoveredIdx].completedTrades}
            </span>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-[210px] sm:h-[235px] overflow-visible"
          role="img"
          aria-label="Biểu đồ xu hướng đăng tin và giao dịch hoàn tất theo tuần"
        >
          {/* Baseline */}
          <line
            x1={paddingX / 2}
            y1={paddingTop + plotHeight}
            x2={svgWidth - paddingX / 2}
            y2={paddingTop + plotHeight}
            stroke="#E6DACD"
            strokeWidth="1"
          />

          {/* Grouped Bars */}
          {data.map((point, idx) => {
            const centerX = paddingX + stepX * idx + stepX / 2;
            const barWidth = 17;
            const gap = 4;

            const newHeight = Math.max(
              8,
              (point.newPosts / maxValue) * plotHeight
            );
            const completedHeight = Math.max(
              8,
              (point.completedTrades / maxValue) * plotHeight
            );

            const orangeX = centerX - barWidth - gap / 2;
            const orangeY = paddingTop + (plotHeight - newHeight);
            const greenX = centerX + gap / 2;
            const greenY = paddingTop + (plotHeight - completedHeight);

            return (
              <g
                key={point.day}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Hover highlight column */}
                <rect
                  x={centerX - stepX / 2 + 4}
                  y={paddingTop - 8}
                  width={stepX - 8}
                  height={plotHeight + 12}
                  rx={8}
                  fill={hoveredIdx === idx ? 'rgba(211, 84, 0, 0.05)' : 'transparent'}
                />

                {/* Peak indicator dot */}
                {point.isPeak && (
                  <circle
                    cx={orangeX + barWidth / 2}
                    cy={orangeY - 3}
                    r={3.5}
                    fill="#B94A16"
                  />
                )}

                {/* Orange Bar: Tin mới */}
                <rect
                  x={orangeX}
                  y={orangeY}
                  width={barWidth}
                  height={newHeight}
                  rx={5}
                  fill={hoveredIdx === idx ? '#D35400' : '#B94A16'}
                />

                {/* Green Bar: Đã đổi */}
                <rect
                  x={greenX}
                  y={greenY}
                  width={barWidth}
                  height={completedHeight}
                  rx={5}
                  fill={hoveredIdx === idx ? '#1E824C' : '#0F6B3E'}
                />
              </g>
            );
          })}

          {/* Green Trendline connecting completed trades */}
          {linePoints.length > 1 && (
            <polyline
              fill="none"
              stroke="#1E824C"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polylinePath}
            />
          )}

          {/* Trendline Data Nodes */}
          {linePoints.map((pt, idx) => (
            <circle
              key={pt.point.day}
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === idx ? 5.5 : 4.2}
              fill="#FFFFFF"
              stroke="#1E824C"
              strokeWidth="2.2"
              className="pointer-events-none"
            />
          ))}
        </svg>

        {/* X-Axis Labels */}
        <div
          className="grid mt-1 px-4 sm:px-7 text-center text-[11.5px]"
          style={{
            gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          }}
        >
          {data.map((point) => (
            <span
              key={point.day}
              className={
                point.isPeak
                  ? 'font-bold text-[#B94A16]'
                  : 'font-medium text-[#756A63]'
              }
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WeeklyTrendChart;
