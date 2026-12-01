import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';

import { useAdminStats } from '@/features/admin/hooks';
import {
  AdminCampusScope,
  AdminDateRange,
} from '@/features/admin/types';
import { AdminLayoutOutletContext } from '@/types';

import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

export const AdminLayout: React.FC = () => {
  const [campus, setCampus] = useState<AdminCampusScope>('ALL');
  const [range, setRange] = useState<AdminDateRange>('7D');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const { data: statsResponse } = useAdminStats({ campus, range });
  const pendingPostsCount = statsResponse?.data?.pendingPostsCount ?? 0;
  const pendingReportsCount = statsResponse?.data?.pendingReportsCount ?? 0;

  const outletContext: AdminLayoutOutletContext = {
    campus,
    range,
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2D241E] font-body flex">
      <AdminSidebar
        pendingPostsCount={pendingPostsCount}
        pendingReportsCount={pendingReportsCount}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminHeader
          campus={campus}
          range={range}
          pendingReportsCount={pendingReportsCount}
          onCampusChange={setCampus}
          onRangeChange={setRange}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet context={outletContext} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
