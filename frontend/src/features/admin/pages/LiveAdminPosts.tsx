import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ApiImage } from '@/components/ui/ApiImage';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/feedback';
import { useLiveAdminItems, useItemModeration } from '../hooks/useLiveAdmin';
import { useManagementMutation } from '../hooks/useManagement';
import { managementApi } from '../api/managementApi';
import type { BatchRequest } from '../types/management';
import { PageControls, QueryFeedback } from '../components/ManagementFeedback';

export default function LiveAdminPosts() {
  const [page, setPage] = useState(0), [notes, setNotes] = useState<Record<number,string>>({});
  const [ids, setIds] = useState<number[]>([]), [batchReason, setBatchReason] = useState('');
  const [intent, setIntent] = useState<BatchRequest | null>(null);
  const list = useLiveAdminItems(page), moderation = useItemModeration(notes);
  const batch = useManagementMutation((body: BatchRequest) => managementApi.batch(body.ids, body.decision, body.reasons), 'Đã kiểm duyệt nhóm bài đăng.');
  const selected = ids.filter(id => list.data?.data.some(row => row.itemId === id));
  const busy = moderation.isPending || batch.isPending;
  return <section className="space-y-5">
    <PageHeader eyebrow="QUẢN LÝ NỘI DUNG" title="Kiểm duyệt bài đăng" description="Xem thông tin và ảnh thực tế trước khi đưa bài đăng lên chợ." />
    <p className="text-sm">{list.data?.meta.totalItems ?? 0} bài đang chờ duyệt</p>
    <div className="ui-panel space-y-3">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={busy || !list.data?.data.length} checked={Boolean(list.data?.data.length && selected.length === list.data.data.length)} onChange={event => setIds(event.target.checked ? (list.data?.data.map(row => row.itemId) || []) : [])} />Chọn tất cả trên trang (tối đa 20 bài)</label>
      <label className="text-xs block">Lý do từ chối nhóm<input className="ui-input mt-2" value={batchReason} maxLength={500} disabled={busy} onChange={event => setBatchReason(event.target.value)} /></label>
      <div className="flex flex-wrap gap-2"><Button size="sm" disabled={busy || !selected.length} onClick={() => setIntent({ ids: [...selected], decision: 'approve', reasons: [] })}>Duyệt nhóm ({selected.length})</Button><Button size="sm" variant="danger" disabled={busy || !selected.length || !batchReason.trim()} onClick={() => setIntent({ ids: [...selected], decision: 'reject', reasons: [batchReason.trim()] })}>Từ chối nhóm</Button></div>
    </div>
    <QueryFeedback loading={list.isPending} error={list.isError} empty={list.data?.data.length === 0} onRetry={() => void list.refetch()} />
    {list.data?.data.map(item => <article key={item.itemId} className="ui-panel space-y-4">
      <label className="flex items-start gap-3"><input type="checkbox" aria-label={`Chọn bài ${item.itemId}`} className="mt-1" disabled={busy} checked={selected.includes(item.itemId)} onChange={event => setIds(previous => event.target.checked ? [...previous, item.itemId] : previous.filter(id => id !== item.itemId))} /><h2 className="text-lg font-bold">#{item.itemId} — {item.title}</h2></label>
      <p className="text-xs text-text-muted">{item.author?.fullName} · {item.campusName} · {item.category} · {item.type} · {item.itemCondition}%</p>
      <p className="whitespace-pre-wrap text-sm">{item.description}</p>
      <div className="flex gap-2 overflow-x-auto">{item.images.map(image => <ApiImage key={image.imageId} src={image.imageUrl} alt={item.title} className="h-40 w-40 rounded-xl object-cover" />)}</div>
      <label className="block text-xs">Lý do từ chối<textarea aria-label={`Lý do từ chối bài ${item.itemId}`} maxLength={500} value={notes[item.itemId] || ''} disabled={busy} onChange={event => setNotes(previous => ({ ...previous, [item.itemId]: event.target.value }))} className="ui-input block mt-2 min-h-24" /></label>
      <div className="flex gap-3"><Button size="sm" disabled={busy} onClick={() => moderation.mutate({ id: item.itemId, approve: true })}>Duyệt bài</Button><Button size="sm" variant="danger" disabled={busy || !notes[item.itemId]?.trim()} onClick={() => moderation.mutate({ id: item.itemId, approve: false })}>Từ chối</Button></div>
    </article>)}
    <PageControls page={page} totalPages={list.data?.meta.totalPages || 0} pending={list.isFetching || busy} onChange={next => { setPage(next); setIds([]); }} />
    <ConfirmDialog isOpen={intent !== null} title="Xác nhận kiểm duyệt nhóm" message={`${intent?.decision === 'approve' ? 'Duyệt' : 'Từ chối'} ${intent?.ids.length || 0} bài đã chọn? Nếu một bài không còn chờ duyệt, toàn bộ nhóm sẽ được giữ nguyên.`} variant="warning" isLoading={batch.isPending} onClose={() => setIntent(null)} onConfirm={async () => { if (!intent) return; try { await batch.mutateAsync(intent); setIntent(null); setIds([]); setBatchReason(''); } catch { /* Keep the selection and reason for retry. */ } }} />
  </section>;
}
