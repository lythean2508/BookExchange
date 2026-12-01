import React from 'react';
import { Send, Inbox, Layers } from 'lucide-react';

import {
  OfferDirectionTab,
  OfferStatusFilter,
  OfferTabsProps,
} from '../types';

export const OfferTabs: React.FC<OfferTabsProps> = ({
  direction,
  statusFilter,
  directionCounts,
  statusCounts,
  onDirectionChange,
  onStatusFilterChange,
  className = '',
}) => {
  const directionItems: Array<{
    id: OfferDirectionTab;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'SENT',
      label: 'Kèo đã gửi & Xin 0đ',
      count: directionCounts.sent,
      icon: <Send className="w-3.5 h-3.5" />,
    },
    {
      id: 'RECEIVED',
      label: 'Đề xuất nhận được',
      count: directionCounts.received,
      icon: <Inbox className="w-3.5 h-3.5" />,
    },
    {
      id: 'ALL',
      label: 'Tất cả',
      count: directionCounts.all,
      icon: <Layers className="w-3.5 h-3.5" />,
    },
  ];

  const statusItems: Array<{
    id: OfferStatusFilter;
    label: string;
    count: number;
  }> = [
    { id: 'ALL', label: 'Tất cả đồ & kèo', count: statusCounts.all },
    { id: 'ACTIVE', label: 'Hẹn lấy tại sảnh', count: statusCounts.active },
    { id: 'PENDING', label: 'Đang chờ duyệt', count: statusCounts.pending },
    { id: 'COMPLETED', label: 'Đã nhận / Đổi xong', count: statusCounts.completed },
  ];

  return (
    <div className={`flex flex-col gap-3 font-body ${className}`}>
      {/* Hàng 1: Chuyển luồng Đã gửi vs Nhận được */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F3E9DD]/70 border border-[#E6DACD]/70 self-start">
        {directionItems.map((tab) => {
          const isActive = direction === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onDirectionChange(tab.id)}
              className={`h-9 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-[#9E3D00] shadow-warm-xs border border-[#E6DACD]/60'
                  : 'text-[#756A63] hover:text-[#2D241E]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10.5px] font-bold ${
                  isActive
                    ? 'bg-[#FDF3E1] text-[#D35400]'
                    : 'bg-white/70 text-[#756A63]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hàng 2: Bộ lọc trạng thái kiểu pill giống thiết kế */}
      <div className="flex flex-wrap items-center gap-2">
        {statusItems.map((item) => {
          const isActive = statusFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onStatusFilterChange(item.id)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#FDF3E1] border-[#F5D7B2] text-[#D35400] shadow-2xs'
                  : 'bg-[#FAF6F0] border-[#E6DACD] text-[#756A63] hover:text-[#2D241E] hover:bg-[#F3E9DD]/50'
              }`}
            >
              {item.label} ({item.count})
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OfferTabs;
