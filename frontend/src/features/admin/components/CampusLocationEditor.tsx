import { lazy, Suspense, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useCampusLocations, useMapConfig, useMapSearch } from '@/features/maps/hooks/useMaps';
import type { MapPoint } from '@/features/maps/types';
import { parsePoint, validPoint } from '@/features/maps/utils/meeting';
import { managementApi } from '../api/managementApi';
import { useManagementMutation } from '../hooks/useManagement';
import type { CampusLocationProps, CampusPointFormProps } from '../types/management';
const LocationMap = lazy(() => import('@/features/maps/components/LocationMap'));

export function CampusLocationEditor({ campusId, onClose }: CampusLocationProps) {
  const campuses = useCampusLocations();
  const campus = campuses.data?.data.content.find(row => row.campusId === campusId);
  const [busy, setBusy] = useState(false);
  return <Modal isOpen onClose={() => { if (!busy) onClose(); }} title={`Tọa độ cơ sở #${campusId}`} maxWidth="lg">
    {campuses.isPending ? <p>Đang tải tọa độ...</p> : <CampusPointForm key={campusId} campusId={campusId} initial={campus && validPoint(campus.latitude, campus.longitude) ? { latitude: campus.latitude!, longitude: campus.longitude! } : null} onClose={onClose} onBusyChange={setBusy} />}
  </Modal>;
}
function CampusPointForm({ campusId, initial, onClose, onBusyChange }: CampusPointFormProps) {
  const [lat, setLat] = useState(initial ? String(initial.latitude) : ''), [lon, setLon] = useState(initial ? String(initial.longitude) : '');
  const [focus, setFocus] = useState(initial), [q, setQ] = useState(''), [submitted, setSubmitted] = useState('');
  const [error, setError] = useState(''); const config = useMapConfig();
  const search = useMapSearch(submitted, Boolean(config.data?.data.geocodingEnabled && q.trim() === submitted));
  const mutation = useManagementMutation((point: MapPoint) => managementApi.campusLocation(campusId, point), 'Đã lưu tọa độ cơ sở.');
  const point = parsePoint(lat, lon);
  const choose = (value: MapPoint) => { setLat(String(value.latitude)); setLon(String(value.longitude)); setFocus(value); setSubmitted(''); };
  return <form className="space-y-4 max-h-[65vh] overflow-y-auto" onSubmit={async e => { e.preventDefault(); if (!point) { setError('Chọn ghim hoặc nhập tọa độ hợp lệ.'); return; } onBusyChange(true); try { await mutation.mutateAsync(point); onClose(); } catch { /* Mutation handles feedback. */ } finally { onBusyChange(false); } }}>
    <p className="text-xs text-text-muted">Tọa độ này xuất hiện trong danh sách chọn cơ sở khi đặt điểm hẹn. Kiểm tra đúng cổng/khuôn viên trước khi lưu.</p>
    <fieldset disabled={mutation.isPending} className="space-y-3">
      <div className="flex gap-2"><input aria-label="Tìm địa chỉ cơ sở" className="ui-input min-w-0" value={q} maxLength={200} onChange={e => setQ(e.target.value)} placeholder="Tên trường hoặc địa chỉ cơ sở" /><Button type="button" size="sm" variant="outline" disabled={!config.data?.data.geocodingEnabled || q.trim().length < 3} isLoading={search.isFetching} onClick={() => { if (submitted === q.trim()) void search.refetch(); else setSubmitted(q.trim()); }}>Tìm</Button></div>
      {submitted === q.trim() && search.data?.data.results.map(place => <button type="button" key={place.placeId} className="block w-full text-left rounded-xl border p-3 text-xs" onClick={() => choose(place)}>{place.address}</button>)}
      {search.isError && <p role="alert" className="text-xs text-red-700">{search.error.message}</p>}
      <Suspense fallback={<p>Đang tải bản đồ...</p>}><LocationMap point={point} focusPoint={focus} editable={!mutation.isPending} onSelect={choose} /></Suspense>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs">Vĩ độ<input className="ui-input mt-2" value={lat} inputMode="decimal" onChange={e => setLat(e.target.value)} /></label><label className="text-xs">Kinh độ<input className="ui-input mt-2" value={lon} inputMode="decimal" onChange={e => setLon(e.target.value)} /></label></div>
      <Button type="button" size="sm" variant="ghost" disabled={!point} onClick={() => setFocus(point ? { ...point } : null)}>Xem tọa độ này</Button>
    </fieldset>
    <p className="text-[11px] text-text-muted">Tìm địa chỉ: <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer" className="underline">Geoapify</a> · © OpenStreetMap contributors</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <div className="flex justify-end gap-2"><Button type="button" variant="ghost" disabled={mutation.isPending} onClick={onClose}>Hủy</Button><Button type="submit" isLoading={mutation.isPending}>Lưu tọa độ</Button></div>
  </form>;
}
