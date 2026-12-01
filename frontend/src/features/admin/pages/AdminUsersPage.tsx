import React, { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';

import { useToast } from '@/components/feedback/Toast';
import { ROUTES } from '@/constants/routes';
import { AdminLayoutOutletContext } from '@/types';

import {
  AdminUserDetailModal,
  AdminUserFilterBar,
  AdminUserTable,
} from '../components';
import { useAdminUserMutation, useAdminUsers } from '../hooks';
import {
  AdminCampusScope,
  AdminUserActionType,
  AdminUserFacultyFilter,
  AdminUserFilter,
  AdminUserItem,
  AdminUserStatusTab,
} from '../types';

export const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const outletContext = useOutletContext<AdminLayoutOutletContext | undefined>();
  const globalCampus = outletContext?.campus || 'ALL';

  const [status, setStatus] = useState<AdminUserStatusTab>('ALL');
  const [search, setSearch] = useState('');
  const [localCampus, setLocalCampus] = useState<AdminCampusScope | null>(null);
  const [faculty, setFaculty] = useState<AdminUserFacultyFilter>('ALL');
  const [page, setPage] = useState(0);
  const [inspectingUserId, setInspectingUserId] = useState<string | null>(null);
  const [actingUserId, setActingUserId] = useState<string | null>(null);

  const effectiveCampus = localCampus ?? globalCampus;

  const filter: AdminUserFilter = useMemo(
    () => ({
      status,
      search,
      campus: effectiveCampus,
      faculty,
      page,
      size: 5,
    }),
    [status, search, effectiveCampus, faculty, page]
  );

  const { data, isLoading, isError, refetch } = useAdminUsers(filter);
  const { executeUserActionAsync, isActingUser, saveUserNoteAsync } =
    useAdminUserMutation();

  const responseData = data?.data;
  const items = useMemo(() => responseData?.items || [], [responseData]);
  const statusCounts = responseData?.statusCounts || {
    ALL: 0,
    VERIFIED: 0,
    UNVERIFIED: 0,
    SUSPENDED: 0,
  };

  const handleUserAction = async (user: AdminUserItem, action: AdminUserActionType) => {
    try {
      setActingUserId(user.id);
      await executeUserActionAsync({
        id: user.id,
        payload: { action },
      });
    } finally {
      setActingUserId(null);
    }
  };

  const handleSaveNote = async (userId: string, note: string) => {
    await saveUserNoteAsync({
      id: userId,
      payload: { note },
    });
  };

  const handleExportCsv = () => {
    if (items.length === 0) {
      showToast({
        message: 'Không có dữ liệu sinh viên để xuất file CSV.',
        type: 'info',
      });
      return;
    }

    const csvRows = [
      ['Ho ten', 'MSSV', 'Email', 'Khoa', 'Dia diem KTX', 'Diem uy tin', 'Trang thai'].join(','),
      ...items.map((u) =>
        [
          `"${u.fullName}"`,
          `"${u.studentCode || 'Khong co'}"`,
          `"${u.email}"`,
          `"${u.facultyLabel}"`,
          `"${u.dormLocation}"`,
          u.trustScore !== null ? u.trustScore.toFixed(1) : 'Moi',
          u.status,
        ].join(',')
      ),
    ];

    const blob = new Blob([`\uFEFF${csvRows.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `unipass-sinh-vien-trang-${page + 1}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast({
      message: 'Đã xuất danh sách sinh viên (.csv) thành công!',
      type: 'success',
    });
  };

  return (
    <div className="space-y-5">
      <AdminUserFilterBar
        totalAccounts={statusCounts.ALL}
        filter={filter}
        statusCounts={statusCounts}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus);
          setPage(0);
        }}
        onSearchChange={(nextSearch) => {
          setSearch(nextSearch);
          setPage(0);
        }}
        onCampusChange={(nextCampus) => {
          setLocalCampus(nextCampus);
          setPage(0);
        }}
        onFacultyChange={(nextFaculty) => {
          setFaculty(nextFaculty);
          setPage(0);
        }}
        onExportCsv={handleExportCsv}
      />

      <AdminUserTable
        items={items}
        page={responseData?.page ?? page}
        size={responseData?.size ?? 5}
        total={responseData?.total ?? 0}
        totalPages={responseData?.totalPages ?? 1}
        totalAccountsLabel={statusCounts.ALL}
        isLoading={isLoading}
        isError={isError}
        actingUserId={actingUserId}
        onInspectUser={(user) => setInspectingUserId(user.id)}
        onUserAction={handleUserAction}
        onPageChange={setPage}
        onRetry={() => refetch()}
      />

      <AdminUserDetailModal
        userId={inspectingUserId}
        isOpen={Boolean(inspectingUserId)}
        isMutating={isActingUser}
        onClose={() => setInspectingUserId(null)}
        onUserAction={handleUserAction}
        onSaveNote={handleSaveNote}
        onNavigatePost={(postId) => {
          setInspectingUserId(null);
          navigate(ROUTES.POSTS.DETAIL(postId));
        }}
      />
    </div>
  );
};

export default AdminUsersPage;
