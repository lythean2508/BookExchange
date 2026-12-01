import type { MeetingDraft, MeetingLocation, MeetingUpdate, MapPoint } from '../types/index.ts';

export const validPoint = (latitude: unknown, longitude: unknown): boolean =>
  typeof latitude === 'number' && Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
  typeof longitude === 'number' && Number.isFinite(longitude) && Math.abs(longitude) <= 180;

export const parsePoint = (latitude: string, longitude: string): MapPoint | null => {
  if (!latitude.trim() || !longitude.trim()) return null;
  const lat = Number(latitude), lon = Number(longitude);
  return validPoint(lat, lon) ? { latitude: lat, longitude: lon } : null;
};

export const meetingPoint = (meeting: MeetingLocation): MapPoint | null =>
  validPoint(meeting.latitude, meeting.longitude)
    ? { latitude: meeting.latitude!, longitude: meeting.longitude! } : null;

export const canEditMeeting = (status: string, userId: number, senderId: number, receiverId: number): boolean =>
  userId > 0 && (userId === senderId || userId === receiverId) && ['PENDING', 'ACCEPTED'].includes(status);

export const localDateTime = (iso: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const meetingDraft = (meeting: MeetingLocation): MeetingDraft => ({
  address: meeting.address || '', time: localDateTime(meeting.meetingTime),
  latitude: meeting.latitude === null ? '' : String(meeting.latitude),
  longitude: meeting.longitude === null ? '' : String(meeting.longitude),
});

export const buildMeetingUpdate = (draft: MeetingDraft, version: number, now = Date.now()): MeetingUpdate => {
  const point = parsePoint(draft.latitude, draft.longitude);
  if (!point) throw new Error('Chọn một điểm trên bản đồ hoặc nhập tọa độ hợp lệ.');
  const address = draft.address.trim();
  if (!address || address.length > 255) throw new Error('Nhập địa chỉ từ 1 đến 255 ký tự.');
  const date = new Date(draft.time);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(draft.time) ||
      !Number.isFinite(date.getTime()) || localDateTime(date.toISOString()) !== draft.time || date.getTime() <= now)
    throw new Error('Chọn ngày và giờ hẹn hợp lệ trong tương lai.');
  if (!Number.isInteger(version) || version < 0) throw new Error('Tải lại điểm hẹn trước khi lưu.');
  return { ...point, address, meetingTime: date.toISOString(), expectedVersion: version };
};

/** Build a trusted navigation URL from the saved coordinates, never from arbitrary server URLs. */
export const directionsUrl = (point: MapPoint | null): string | null => {
  if (!point || !validPoint(point.latitude, point.longitude)) return null;
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('destination', `${point.latitude},${point.longitude}`);
  return url.href;
};
