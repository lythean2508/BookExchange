import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { AdminLayoutOutletContext } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/feedback/Toast';

import {
  AdminAnnouncementModal,
  AdminCommandBanner,
  AdminKpiCards,
  HighDemandSubjectsCard,
  WeeklyTrendChart,
} from '../components';
import { useAdminStats } from '../hooks';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const outletContext = useOutletContext<AdminLayoutOutletContext | undefined>();
  const campus = outletContext?.campus || 'ALL';
  const range = outletContext?.range || '7D';

  const [isAnnouncementOpen, setIsAnnouncementOpen] = useState(false);

  const {
    data: statsResponse,
    isLoading,
    isError,
    refetch,
  } = useAdminStats({ campus, range });

  const stats = statsResponse?.data;

  const handleExportReport = () => {
    if (!stats) return;

    const csvRows = [
      ['Ngay', 'Tin moi', 'Giao dich hoan tat'],
      ...stats.weeklyTrend.map((pt) => [
        pt.label,
        String(pt.newPosts),
        String(pt.completedTrades),
      ]),
    ];
    const csvContent = csvRows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `unipass-admin-report-${campus.toLowerCase()}-${range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      message: 'Đã xuất file báo cáo thống kê CSV thành công!',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Skeleton className="lg:col-span-7 h-80 w-full rounded-2xl" />
          <Skeleton className="lg:col-span-5 h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="bg-white rounded-2xl border border-[#E6DACD] p-10 text-center flex flex-col items-center gap-3">
        <p className="font-heading font-bold text-base text-[#2D241E]">
          Không thể tải dữ liệu Bảng Điều Khiển Admin
        </p>
        <p className="text-xs text-[#756A63]">
          Đã có lỗi xảy ra khi lấy báo cáo hệ thống. Vui lòng thử lại.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. Command Banner */}
      <AdminCommandBanner
        campusLabel={stats.campusLabel}
        onExportReport={handleExportReport}
        onOpenAnnouncementModal={() => setIsAnnouncementOpen(true)}
      />

      {/* 2. 4 KPI Summary Cards */}
      <AdminKpiCards
        kpis={stats.kpis}
        onOpenReports={() => navigate(ROUTES.ADMIN.REPORTS)}
      />

      {/* 3. Trend Chart (7 cols) + High Demand Subjects (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex">
          <WeeklyTrendChart
            rangeLabel={stats.rangeLabel}
            newPostsTotal={stats.kpis.newPostsCount}
            completedTradesTotal={stats.kpis.completedTradesCount}
            data={stats.weeklyTrend}
            className="w-full"
          />
        </div>

        <div className="lg:col-span-5 flex">
          <HighDemandSubjectsCard
            semesterLabel={stats.semesterLabel}
            subjects={stats.highDemandSubjects}
            className="w-full"
          />
        </div>
      </div>

      {/* Modal Gửi thông báo KTX */}
      <AdminAnnouncementModal
        isOpen={isAnnouncementOpen}
        onClose={() => setIsAnnouncementOpen(false)}
      />
    </div>
  );
};

export default AdminDashboardPage;
