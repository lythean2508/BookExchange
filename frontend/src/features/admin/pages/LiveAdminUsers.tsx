import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { useCatalogOptions, useManagedUsers } from '../hooks/useManagement';
import { PageControls, QueryFeedback } from '../components/ManagementFeedback';
import { UserInspector } from '../components/UserInspector';
import type { UserStatus } from '../types/management';

export default function LiveAdminUsers() {
  const [q, setQ] = useState(''), [submitted, setSubmitted] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [universityId, setUniversity] = useState<number | undefined>();
  const [page, setPage] = useState(0), [selected, setSelected] = useState<number | null>(null);
  const query = useManagedUsers({ q: submitted, status, universityId, page });
  const universities = useCatalogOptions('universities');
  return <section className="space-y-5">
    <PageHeader eyebrow="QUẢN TRỊ THÀNH VIÊN" title="Tài khoản sinh viên" description="Tìm tài khoản, xử lý vi phạm và quản lý ghi chú nội bộ." />
    <form className="ui-panel flex flex-wrap gap-3 items-end" onSubmit={e => { e.preventDefault(); setSubmitted(q.trim()); setPage(0); }}>
      <label className="text-xs flex-1 min-w-[180px]">Tên, email hoặc MSSV<input className="ui-input mt-2" value={q} maxLength={100} onChange={e => setQ(e.target.value)} /></label>
      <label className="text-xs">Trạng thái<select className="ui-input mt-2" value={status} onChange={e => { setStatus(e.target.value as UserStatus | ''); setPage(0); }}><option value="">Tất cả</option><option value="ACTIVE">Đang hoạt động</option><option value="PENDING_VERIFICATION">Chờ xác minh</option><option value="LOCKED">Đã khóa</option></select></label>
      <label className="text-xs">Trường<select className="ui-input mt-2" value={universityId || ''} onChange={e => { setUniversity(e.target.value ? Number(e.target.value) : undefined); setPage(0); }}><option value="">Tất cả trường</option>{universities.data?.map(row => <option key={row.universityId} value={row.universityId}>{row.universityName}</option>)}</select></label>
      <Button type="submit">Tìm tài khoản</Button>
    </form>
    <QueryFeedback loading={query.isPending} error={query.isError} empty={query.data?.data.length === 0} onRetry={() => void query.refetch()} />
    {query.data && <div className="ui-panel overflow-x-auto"><p className="text-xs text-text-muted mb-4">{query.data.meta.totalItems} tài khoản phù hợp</p><table className="w-full text-sm text-left"><thead><tr className="border-b"><th className="p-3">Tài khoản</th><th className="p-3">MSSV / trường</th><th className="p-3">Trạng thái / vai trò</th><th className="p-3">Thao tác</th></tr></thead><tbody>{query.data.data.map(user => <tr key={user.userId} className="border-b border-[#EFE6DC]"><td className="p-3"><strong>{user.fullName}</strong><p className="text-xs text-text-muted">#{user.userId} · {user.email}</p></td><td className="p-3">{user.studentCode}<p className="text-xs text-text-muted">Trường #{user.universityId}</p></td><td className="p-3">{user.status}<p className="text-xs">{user.role}</p></td><td className="p-3"><Button size="sm" variant="outline" onClick={() => setSelected(user.userId)}>Chi tiết #{user.userId}</Button></td></tr>)}</tbody></table>
      <PageControls page={page} totalPages={query.data.meta.totalPages} pending={query.isFetching} onChange={setPage} /></div>}
    {selected !== null && <UserInspector key={selected} userId={selected} onClose={() => setSelected(null)} />}
  </section>;
}
