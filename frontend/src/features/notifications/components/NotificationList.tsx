import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PageControls, QueryFeedback } from '@/features/admin/components/ManagementFeedback';
import { useNotifications, useReadNotifications } from '../hooks/useNotifications';
import { notificationRoute } from '../utils/notificationRoute';
import type { NotificationListProps } from '../types';

export function NotificationList({ onClose }: NotificationListProps) {
  const [page, setPage] = useState(0), [unread, setUnread] = useState(false);
  const query = useNotifications(page, unread); const read = useReadNotifications(); const navigate = useNavigate();
  return <section role="region" aria-label="Hộp thông báo" className="absolute top-full right-0 mt-3 w-[410px] max-w-[calc(100vw-32px)] max-h-[70vh] bg-white border border-[#E6DACD] rounded-2xl shadow-warm-lg z-50 flex flex-col overflow-hidden">
    <div className="p-4 border-b border-[#EFE6DC] space-y-3">
      <div className="flex items-center justify-between gap-2"><h2 className="font-heading font-bold">Thông báo ({query.data?.meta.unreadCount ?? 0} chưa đọc)</h2><button aria-label="Đóng thông báo" className="ui-text-link" onClick={onClose}>Đóng</button></div>
      <div className="flex flex-wrap gap-2"><Button size="sm" variant={unread ? 'outline' : 'primary'} onClick={() => { setUnread(false); setPage(0); }}>Tất cả</Button><Button size="sm" variant={unread ? 'primary' : 'outline'} onClick={() => { setUnread(true); setPage(0); }}>Chưa đọc</Button>
        <Button size="sm" variant="ghost" isLoading={read.isPending} disabled={!query.data?.meta.unreadCount} leftIcon={<CheckCheck className="h-4 w-4" />} onClick={() => read.mutate(null, { onSuccess: () => setPage(0) })}>Đọc tất cả</Button></div>
    </div>
    <div className="overflow-y-auto p-2 space-y-1">
      <QueryFeedback loading={query.isPending} error={query.isError} empty={query.data?.data.length === 0} onRetry={() => void query.refetch()} />
      {query.data?.data.map(notice => <button key={notice.notificationId} disabled={read.isPending} className={`w-full text-left rounded-xl p-3 hover:bg-[#F3E9DD] ${notice.isRead ? 'bg-white' : 'bg-[#FAF6F0] border-l-4 border-[#D35400]'}`} onClick={async () => {
        try { if (!notice.isRead) { await read.mutateAsync(notice.notificationId); if (unread) setPage(0); } const route = notificationRoute(notice); if (route) { onClose(); navigate(route); } } catch { /* Feedback is handled by the mutation. */ }
      }}><strong className="block text-sm break-words">{notice.title}</strong><span className="block text-xs text-[#756A63] whitespace-pre-wrap break-words mt-1">{notice.message}</span><time className="block mt-2 text-[10px] text-[#756A63]">{new Date(notice.createdAt).toLocaleString('vi-VN')}</time></button>)}
      <PageControls page={page} totalPages={query.data?.meta.totalPages || 0} pending={query.isFetching} onChange={setPage} />
    </div>
  </section>;
}
