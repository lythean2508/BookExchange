import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { useAuditLogs } from '../hooks/useManagement';
import type { LogSearch } from '../types/management';
import { PageControls, QueryFeedback } from '../components/ManagementFeedback';
export default function LiveAdminLogs() {
  const [actor, setActor] = useState(''), [action, setAction] = useState(''), [error, setError] = useState('');
  const [filter, setFilter] = useState<LogSearch>({ action: '', page: 0 });
  const query = useAuditLogs(filter);
  return <section className="space-y-5"><PageHeader eyebrow="NHẬT KÝ QUẢN TRỊ" title="Lịch sử thao tác" description="Theo dõi người thực hiện, đối tượng và kết quả của từng thay đổi quản trị." />
    <form className="ui-panel flex flex-wrap gap-3 items-end" onSubmit={e => { e.preventDefault(); if (actor.trim() && (!/^\d+$/.test(actor) || Number(actor) < 1)) { setError('ID Admin phải là số nguyên dương.'); return; } setError(''); setFilter({ actorId: actor ? Number(actor) : undefined, action: action.trim().toUpperCase(), page: 0 }); }}>
      <label className="text-xs">ID Admin<input className="ui-input mt-2" inputMode="numeric" value={actor} onChange={e => setActor(e.target.value)} /></label>
      <label className="text-xs flex-1">Hành động<input className="ui-input mt-2" placeholder="Ví dụ: USER_LOCK, CATALOG_CREATED" value={action} maxLength={64} onChange={e => setAction(e.target.value)} /></label><Button type="submit">Lọc nhật ký</Button>
    </form>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <QueryFeedback loading={query.isPending} error={query.isError} empty={query.data?.data.length === 0} onRetry={() => void query.refetch()} />
    {query.data && <div className="ui-panel overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr className="border-b"><th className="p-3">Thời gian / Admin</th><th className="p-3">Hành động / đối tượng</th><th className="p-3">Nội dung</th></tr></thead><tbody>{query.data.data.map(row => <tr key={row.logId} className="border-b border-[#EFE6DC]"><td className="p-3"><time>{new Date(row.createdAt).toLocaleString('vi-VN')}</time><p>{row.actorName} (#{row.actorId})</p></td><td className="p-3"><strong>{row.action}</strong><p>{row.targetType} #{row.targetId ?? '—'}</p></td><td className="p-3 whitespace-pre-wrap">{row.summary}</td></tr>)}</tbody></table><PageControls page={filter.page} totalPages={query.data.meta.totalPages} pending={query.isFetching} onChange={page => setFilter(previous => ({ ...previous, page }))} /></div>}
  </section>;
}
