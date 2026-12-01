import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/feedback';
import { managementApi } from '../api/managementApi';
import { useManagedUser, useManagementMutation } from '../hooks/useManagement';
import type { UserAction, UserActionBody, UserInspectorProps, UserRole } from '../types/management';
import { QueryFeedback } from './ManagementFeedback';

export function UserInspector({ userId, onClose }: UserInspectorProps) {
  const query = useManagedUser(userId); const { user: actor } = useAuth();
  const [reason, setReason] = useState(''), [note, setNote] = useState('');
  const [actionTarget, setActionTarget] = useState<UserAction | null>(null);
  const [roleTarget, setRoleTarget] = useState<UserRole | null>(null);
  const action = useManagementMutation((body: UserActionBody) => managementApi.action(userId, body.action, body.reason), 'Đã cập nhật trạng thái tài khoản.');
  const role = useManagementMutation((value: UserRole) => managementApi.role(userId, value), 'Đã cập nhật vai trò. Tài khoản cần đăng nhập lại.');
  const saveNote = useManagementMutation((value: string) => managementApi.note(userId, value), 'Đã lưu ghi chú nội bộ.');
  const data = query.data?.data, self = Number(actor?.id) === userId;
  const busy = action.isPending || role.isPending || saveNote.isPending;
  return <>
    <Modal isOpen onClose={() => { if (!busy) onClose(); }} title={`Tài khoản #${userId}`} maxWidth="lg">
      <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
        <QueryFeedback loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
        {data && <>
          <div className="rounded-xl bg-[#FAF6F0] p-4 text-sm space-y-1 break-words"><strong>{data.fullName}</strong><p>{data.email} · {data.studentCode}</p><p>Trường #{data.universityId} · Cơ sở {data.campusId ? `#${data.campusId}` : 'chưa chọn'}</p><p>{data.status} · {data.role} · Uy tín {Number(data.trustScore).toFixed(2)}/5</p>{data.bannedReason && <p className="text-red-700">Lý do khóa: {data.bannedReason}</p>}</div>
          <label className="block text-xs font-semibold">Lý do khóa / nhắc nhở (tối đa 500 ký tự)<textarea className="ui-input mt-2 min-h-20" value={reason} maxLength={500} disabled={busy} onChange={e => setReason(e.target.value)} /></label>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={busy || !reason.trim()} onClick={() => setActionTarget('WARN')}>Nhắc nhở</Button>
            {data.status === 'ACTIVE' && <Button size="sm" variant="danger" disabled={busy || self || !reason.trim()} onClick={() => setActionTarget('LOCK')}>Khóa tài khoản</Button>}
            {data.status === 'LOCKED' && <Button size="sm" variant="outline" disabled={busy || self} onClick={() => setActionTarget('UNLOCK')}>Mở khóa</Button>}
            <Button size="sm" variant="outline" disabled={busy || self || data.status !== 'ACTIVE'} onClick={() => setRoleTarget(data.role === 'ADMIN' ? 'MEMBER' : 'ADMIN')}>{data.role === 'ADMIN' ? 'Thu hồi quyền Admin' : 'Cấp quyền Admin'}</Button>
          </div>
          {self && <p className="text-xs text-text-muted">Không tự khóa hoặc thay đổi vai trò của chính mình.</p>}
          <form className="space-y-2 border-t pt-4" onSubmit={async e => { e.preventDefault(); if (!note.trim() || busy) return; try { await saveNote.mutateAsync(note.trim()); setNote(''); } catch { /* Mutation reports error. */ } }}>
            <label className="text-xs font-semibold block">Ghi chú nội bộ<textarea className="ui-input mt-2" maxLength={1000} required value={note} disabled={busy} onChange={e => setNote(e.target.value)} /></label><Button type="submit" size="sm" isLoading={saveNote.isPending} disabled={busy || !note.trim()}>Lưu ghi chú</Button>
          </form>
          <div><h3 className="font-semibold text-sm mb-2">20 ghi chú gần nhất</h3>{data.notes?.length ? data.notes.map(row => <div key={row.noteId} className="border-b py-3 text-sm"><p className="whitespace-pre-wrap">{row.note}</p><time className="text-xs text-text-muted">Admin #{row.adminId} · {new Date(row.createdAt).toLocaleString('vi-VN')}</time></div>) : <p className="text-xs text-text-muted">Chưa có ghi chú.</p>}</div>
        </>}
      </div>
    </Modal>
    <ConfirmDialog isOpen={actionTarget !== null} title="Xác nhận xử lý tài khoản" message={`${actionTarget === 'LOCK' ? 'Khóa tài khoản và ẩn các bài đang đăng' : actionTarget === 'UNLOCK' ? 'Mở khóa tài khoản đã xác minh' : 'Gửi nhắc nhở trong ứng dụng'} cho ${data?.email || `#${userId}`}? ${reason}`} isLoading={action.isPending} onClose={() => setActionTarget(null)} onConfirm={async () => { if (!actionTarget) return; try { await action.mutateAsync({ action: actionTarget, reason }); setActionTarget(null); setReason(''); } catch { /* Keep the dialog for retry. */ } }} />
    <ConfirmDialog isOpen={roleTarget !== null} title="Xác nhận thay đổi quyền" message={`Đổi ${data?.email || `#${userId}`} thành ${roleTarget}. Quyền Admin cho phép quản lý thành viên và nội dung; phiên đăng nhập hiện tại của tài khoản sẽ bị thu hồi.`} variant="warning" isLoading={role.isPending} onClose={() => setRoleTarget(null)} onConfirm={async () => { if (!roleTarget) return; try { await role.mutateAsync(roleTarget); setRoleTarget(null); } catch { /* Keep the dialog for retry. */ } }} />
  </>;
}
