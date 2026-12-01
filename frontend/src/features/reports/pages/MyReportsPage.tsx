import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { ProfileSidebar } from '@/features/profile/components';
import { useMyProfile } from '@/features/profile/hooks';

import { useMyReports } from '../hooks';
import { MyReportStatusTab } from '../types';
import { MyReportsList } from '../components/MyReportsList';

export const MyReportsPage: React.FC = () => {
  const { user } = useAuth();
  const { data: profile } = useMyProfile();

  const [activeStatus, setActiveStatus] = useState<MyReportStatusTab>('ALL');
  const [page, setPage] = useState(1);

  const queryParams = useMemo(
    () => ({
      status: activeStatus === 'ALL' ? undefined : activeStatus,
      page:page-1,
      size: 10,
    }),
    [activeStatus, page]
  );

  const { data, isLoading, isError, refetch } = useMyReports(queryParams);

  const studentInfo = useMemo(
    () => ({
      fullName: profile?.fullName || user?.name || 'Sinh viên UniPass',
      phone: profile?.phone || '',
    }),
    [profile, user]
  );

  const handleStatusChange = (status: MyReportStatusTab) => {
    setActiveStatus(status);
    setPage(1);
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF6F0] flex flex-col items-center py-6 px-4 md:px-8 font-body">
      <div className="w-full max-w-[1180px] flex flex-col gap-5">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[13px] text-[#756A63] font-body h-5"
        >
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-1.5 hover:text-[#221A14] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
          <span className="text-[#9E928A] select-none">&gt;</span>
          <Link
            to={ROUTES.PROFILE.ME}
            className="hover:text-[#221A14] transition-colors"
          >
            Tài khoản sinh viên
          </Link>
          <span className="text-[#9E928A] select-none">&gt;</span>
          <span className="font-semibold text-[#221A14]">Báo cáo vi phạm</span>
        </nav>

        {/* Two-Column Dashboard Grid */}
        <div className="w-full flex flex-col lg:flex-row gap-6 items-start">
          <ProfileSidebar
            fullName={studentInfo.fullName}
            phone={studentInfo.phone}

            isVerified={false}
            activeTab="reports"
          />

          <main className="flex-1 w-full">
            <MyReportsList
              reports={data?.data || []}
              isLoading={isLoading}
              isError={isError}
              activeStatus={activeStatus}
              onStatusChange={handleStatusChange}
              onRetry={() => refetch()}
              page={data?.meta?.page || page}
              totalPages={data?.meta?.totalPages || 1}
              onPageChange={setPage}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default MyReportsPage;
