import { useRef, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/feedback';
import { useToast } from '@/components/feedback/Toast';
import { managementApi } from '../api/managementApi';
import { useManagementMutation } from '../hooks/useManagement';
import { parseRecipients } from '../utils/catalog';
import type { AdminAnnouncementModalProps } from '../types';
import type { AnnouncementAttempt, AnnouncementBody } from '../types/management';

export function AdminAnnouncementModal({ isOpen, onClose }: AdminAnnouncementModalProps) {
  const [title, setTitle] = useState(''), [message, setMessage] = useState(''), [recipients, setRecipients] = useState('');
  const [mode, setMode] = useState<'ALL' | 'SELECTED'>('SELECTED');
  const [confirmation, setConfirmation] = useState<AnnouncementBody | null>(null), [error, setError] = useState('');
  const attempt = useRef<AnnouncementAttempt | null>(null);
  const { showToast } = useToast();
  const mutation = useManagementMutation(managementApi.announce, 'Đã xử lý yêu cầu gửi thông báo.');
  if (!isOpen) return null;
  return <>
    <Modal isOpen onClose={() => { if (!mutation.isPending) onClose(); }} title="Gửi thông báo hệ thống" maxWidth="lg">
      <form className="space-y-4 max-h-[65vh] overflow-y-auto" onSubmit={event => {
        event.preventDefault(); setError('');
        try {
          const userIds = mode === 'SELECTED' ? parseRecipients(recipients) : undefined;
          if (mode === 'SELECTED' && !userIds) throw new Error('Nhập ID các tài khoản nhận thông báo.');
          if (!title.trim() || !message.trim()) throw new Error('Nhập tiêu đề và nội dung.');
          const content = { title: title.trim(), message: message.trim(), ...(userIds ? { userIds: userIds.sort((a,b) => a-b) } : {}) };
          const fingerprint = JSON.stringify(content);
          if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, body: { ...content, requestId: crypto.randomUUID() } };
          setConfirmation(attempt.current.body);
        } catch (failure) { setError((failure as Error).message); }
      }}>
        <p className="text-xs text-text-muted">Gửi trong ứng dụng đến tài khoản ACTIVE, tối đa 1000 người/lần. Nếu kết nối gián đoạn, gửi lại cùng nội dung dùng lại mã yêu cầu để tránh trùng.</p>
        <label className="block text-xs font-semibold">Người nhận<select className="ui-input mt-2" value={mode} disabled={mutation.isPending} onChange={e => setMode(e.target.value as 'ALL' | 'SELECTED')}><option value="SELECTED">Các tài khoản cụ thể</option><option value="ALL">Tất cả tài khoản đang hoạt động</option></select></label>
        {mode === 'SELECTED' && <label className="block text-xs font-semibold">ID người nhận<input className="ui-input mt-2" value={recipients} required maxLength={20000} disabled={mutation.isPending} placeholder="Ví dụ: 2, 5, 8" onChange={e => setRecipients(e.target.value)} /></label>}
        <label className="block text-xs font-semibold">Tiêu đề<input className="ui-input mt-2" required maxLength={200} value={title} disabled={mutation.isPending} onChange={e => setTitle(e.target.value)} /></label>
        <label className="block text-xs font-semibold">Nội dung<textarea className="ui-input mt-2 min-h-28" required maxLength={1000} value={message} disabled={mutation.isPending} onChange={e => setMessage(e.target.value)} /></label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" disabled={mutation.isPending} onClick={onClose}>Đóng</Button><Button type="submit" disabled={mutation.isPending}>Xem lại và gửi</Button></div>
      </form>
    </Modal>
    <ConfirmDialog isOpen={confirmation !== null} title="Xác nhận gửi thông báo" message={`Gửi “${confirmation?.title}” đến ${confirmation?.userIds ? `${confirmation.userIds.length} tài khoản được chọn` : 'tất cả tài khoản ACTIVE (tối đa 1000)'}?`} variant="primary" isLoading={mutation.isPending} onClose={() => setConfirmation(null)} onConfirm={async () => {
      if (!confirmation) return;
      try {
        const response = await mutation.mutateAsync(confirmation);
        showToast({ type: 'success', message: `${response.data.replayed ? 'Yêu cầu này đã được gửi trước đó' : 'Đã gửi'} tới ${response.data.recipientCount} tài khoản.` });
        setConfirmation(null); setTitle(''); setMessage(''); setRecipients(''); attempt.current = null; onClose();
      } catch { setError('Chưa xác nhận được kết quả gửi. Thử gửi lại cùng nội dung để tránh tạo thông báo trùng.'); }
    }} />
  </>;
}
export default AdminAnnouncementModal;
