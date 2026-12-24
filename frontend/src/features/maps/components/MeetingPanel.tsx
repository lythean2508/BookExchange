import { lazy, Suspense, useState } from 'react';
import { CalendarClock, MapPin, Navigation, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useMeeting } from '../hooks/useMaps';
import type { MeetingPanelProps } from '../types';
import { canEditMeeting, directionsUrl, meetingPoint } from '../utils/meeting';
import { MeetingEditor } from './MeetingEditor';
import { MeetingDistance } from './MeetingDistance';

const LocationMap = lazy(() => import('./LocationMap'));

export function MeetingPanel({ offer, currentUserId, initiallyEditing = false }: MeetingPanelProps) {
  const participant = currentUserId === offer.senderId || currentUserId === offer.receiverId;
  const query = useMeeting(offer.requestId, participant);
  const [editing, setEditing] = useState(initiallyEditing);
  const meeting = query.data?.data;
  const editable = canEditMeeting(offer.status, currentUserId, offer.senderId, offer.receiverId);
  const point = meeting ? meetingPoint(meeting) : null;
  const directions = directionsUrl(point);
  const time = meeting?.meetingTime || offer.meetingTime;
  if (!participant) return null;
  return <section aria-label="Điểm hẹn trao đổi" className="rounded-2xl border border-[#E6DACD] bg-[#FAF6F0]/60 p-4 space-y-3 min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-heading font-bold text-sm flex items-center gap-2"><MapPin className="w-4 h-4 text-[#D35400]" />Điểm hẹn trao đổi</h3>
      {editable && meeting && !editing && <Button type="button" size="sm" variant="outline" leftIcon={<Pencil className="w-3.5 h-3.5" />} onClick={() => setEditing(true)}>{point ? 'Sửa điểm hẹn' : 'Chọn điểm hẹn'}</Button>}
    </div>
    <p className="text-sm font-semibold break-words">{meeting?.address || offer.meetingLocation || 'Hai bên chưa thống nhất điểm hẹn.'}</p>
    <p className="flex items-start gap-1.5 text-xs text-[#756A63]"><CalendarClock className="w-3.5 h-3.5 shrink-0" />{time ? new Date(time).toLocaleString('vi-VN') : 'Chưa chọn ngày và giờ hẹn.'}</p>
    {query.isPending && <p role="status" className="text-xs text-[#756A63]">Đang tải điểm hẹn...</p>}
    {query.isError && <div role="alert" className="text-xs text-red-700 space-y-2"><p>{query.error.message || 'Không tải được điểm hẹn.'}</p><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Tải lại điểm hẹn</Button></div>}
    {!editing && point && <Suspense fallback={<div className="h-64 bg-[#F3E9DD] animate-pulse rounded-xl" aria-label="Đang tải bản đồ" />}><LocationMap point={point} focusPoint={point} /></Suspense>}
    {directions && <a className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E824C] px-4 py-2.5 text-sm text-white font-semibold hover:bg-[#16683C] focus-visible:ring-2 focus-visible:ring-[#D35400]" href={directions} target="_blank" rel="noopener noreferrer"><Navigation className="w-4 h-4" />Chỉ đường đến điểm hẹn đã lưu</a>}
    {point && <MeetingDistance key={`${point.latitude},${point.longitude}`} destination={point} />}
    {!editing && !point && meeting && <p className="text-xs text-[#756A63]">{editable ? 'Chọn tọa độ điểm hẹn để bật chỉ đường cho cả hai bên.' : 'Giao dịch này chưa lưu tọa độ điểm hẹn.'}</p>}
    {!editable && <p className="text-xs text-[#756A63]">Điểm hẹn chỉ được sửa khi yêu cầu đang chờ hoặc đã chấp nhận, trước khi một bên xác nhận bàn giao.</p>}
    {editing && meeting && <MeetingEditor key={offer.requestId} meeting={meeting} canEdit={editable} onClose={() => setEditing(false)} onSaved={() => setEditing(false)} onReload={async () => {
      const response = await query.refetch();
      if (response.isError || !response.data) throw new Error('Không tải được điểm hẹn.');
      return response.data.data;
    }} />}
  </section>;
}
