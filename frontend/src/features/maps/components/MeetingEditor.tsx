import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Crosshair, MapPin, Search, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/feedback/Toast';
import { MeetingSafetyRules } from '@/components/common/MeetingSafetyRules';
import { mapsApi } from '../api/mapsApi';
import { useCampusLocations, useMapConfig, useMapSearch, useSaveMeeting } from '../hooks/useMaps';
import type { MapPoint, MeetingConflict, MeetingDraft, MeetingEditorProps } from '../types';
import { buildMeetingUpdate, localDateTime, meetingDraft, meetingPoint, parsePoint, validPoint } from '../utils/meeting';

const LocationMap = lazy(() => import('./LocationMap'));
const INPUT = 'w-full min-w-0 rounded-xl border border-[#E6DACD] bg-white px-3 py-2.5 text-sm text-[#2D241E] focus:outline-none focus:ring-2 focus:ring-[#D35400]/30 disabled:opacity-60';

export function MeetingEditor({ meeting, canEdit, onClose, onSaved, onReload }: MeetingEditorProps) {
  const id = useId();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(() => meetingDraft(meeting));
  const [baseVersion, setBaseVersion] = useState(meeting.version);
  const [focusPoint, setFocusPoint] = useState<MapPoint | null>(() => meetingPoint(meeting));
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [formError, setFormError] = useState('');
  const [locating, setLocating] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [minimumTime] = useState(() => localDateTime(new Date().toISOString()));
  const revision = useRef(0);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const config = useMapConfig();
  const campuses = useCampusLocations();
  const geocoding = config.data?.data.geocodingEnabled === true;
  const searching = useMapSearch(submitted, geocoding && query.trim() === submitted);
  const reverse = useMutation({ mutationFn: mapsApi.reverse });
  const save = useSaveMeeting(meeting.requestId);
  const point = parsePoint(draft.latitude, draft.longitude);
  const busy = save.isPending || reloading;
  const editable = canEdit && !busy;
  const conflicted = (save.error as MeetingConflict | null)?.statusCode === 409 || meeting.version !== baseVersion;
  const locatedCampuses = (campuses.data?.data.content || []).filter(c => validPoint(c.latitude, c.longitude));
  const updateDraft = (patch: Partial<MeetingDraft>) => {
    revision.current += 1;
    setDraft(previous => ({ ...previous, ...patch }));
    setFormError('');
  };
  const selectPoint = (next: MapPoint, address?: string) => {
    updateDraft({ latitude: String(next.latitude), longitude: String(next.longitude), ...(address === undefined ? {} : { address }) });
    setFocusPoint(next);
    setSubmitted('');
  };
  const locate = () => {
    if (!navigator.geolocation) { setFormError('Trình duyệt chưa hỗ trợ định vị. Bạn có thể chọn ghim hoặc nhập tọa độ.'); return; }
    const requestRevision = revision.current;
    setLocating(true); setFormError('');
    navigator.geolocation.getCurrentPosition(position => {
      if (!active.current) return;
      setLocating(false);
      if (revision.current === requestRevision) selectPoint({ latitude: position.coords.latitude, longitude: position.coords.longitude });
    }, error => {
      if (!active.current) return;
      setLocating(false);
      if (revision.current === requestRevision) setFormError(error.code === 1
        ? 'Chưa được cấp quyền vị trí. Hãy tìm địa chỉ hoặc chọn ghim trên bản đồ.'
        : 'Không lấy được vị trí hiện tại. Hãy tìm địa chỉ hoặc chọn ghim trên bản đồ.');
    }, { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 });
  };
  const resolveAddress = () => {
    if (!point) return;
    const requestRevision = revision.current;
    reverse.mutate(point, { onSuccess: response => {
      if (!active.current || revision.current !== requestRevision) return;
      const result = response.data.results[0];
      if (result) updateDraft({ address: result.address.slice(0, 255) });
      else setFormError('Không tìm thấy địa chỉ cho ghim này. Bạn có thể tự nhập địa chỉ.');
    } });
  };
  const submit = async () => {
    if (!canEdit || busy || conflicted) return;
    try {
      const payload = buildMeetingUpdate(draft, baseVersion);
      await save.mutateAsync(payload);
      if (!active.current) return;
      showToast({ type: 'success', message: 'Đã lưu điểm hẹn. Đối tác sẽ nhận được thông báo.' });
      onSaved();
    } catch (error) {
      if (error instanceof Error && !('statusCode' in error)) setFormError(error.message);
    }
  };
  const reload = async () => {
    setReloading(true);
    revision.current += 1;
    try {
      const latest = await onReload();
      if (!active.current) return;
      setDraft(meetingDraft(latest)); setBaseVersion(latest.version); setFocusPoint(meetingPoint(latest));
      setFormError(''); save.reset(); reverse.reset(); setSubmitted('');
    } catch { if (active.current) setFormError('Không tải được bản mới. Thay đổi bạn đang sửa vẫn được giữ lại.'); }
    finally { if (active.current) setReloading(false); }
  };
  return <div className="space-y-4 border-t border-[#E6DACD] pt-4">
    <p className="text-xs leading-relaxed text-[#756A63]">Tìm địa chỉ, bấm lên bản đồ hoặc dùng vị trí hiện tại. Kiểm tra ghim và giờ hẹn rồi bấm lưu để hai bên cùng xem.</p>
    <section aria-labelledby={`${id}-safety`} className="space-y-2 rounded-xl border border-border-card bg-[var(--warning-50)] p-3">
      <h4 id={`${id}-safety`} className="text-sm font-semibold">Quy tắc hẹn gặp an toàn</h4>
      <MeetingSafetyRules />
    </section>
    <fieldset disabled={!editable} className="space-y-4 min-w-0">
      <div>
        <label htmlFor={`${id}-search`} className="block text-xs font-semibold mb-1.5">Tìm địa chỉ tại Việt Nam</label>
        <div className="flex gap-2">
          <input id={`${id}-search`} value={query} maxLength={200} placeholder="Ví dụ: Đại học Công nghệ Thông tin, Thủ Đức" className={INPUT} disabled={!geocoding || !editable}
            onChange={e => setQuery(e.target.value)} onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); if (query.trim().length >= 3 && geocoding) { if (submitted === query.trim()) void searching.refetch(); else setSubmitted(query.trim()); } }
            }} />
          <Button type="button" size="sm" variant="outline" aria-label="Tìm địa chỉ" disabled={!geocoding || query.trim().length < 3} isLoading={searching.isFetching} leftIcon={<Search className="h-4 w-4" />} onClick={() => {
            if (submitted === query.trim()) void searching.refetch(); else setSubmitted(query.trim());
          }}>Tìm</Button>
        </div>
        {config.isPending ? <p className="text-xs mt-1.5 text-[#756A63]">Đang kiểm tra dịch vụ tìm địa chỉ...</p> : !geocoding && <p className="text-xs mt-1.5 text-amber-800">Tìm địa chỉ hiện chưa sẵn sàng. Bạn vẫn chọn được ghim, dùng GPS hoặc nhập tọa độ và địa chỉ.</p>}
        {submitted && query.trim() === submitted && <div aria-live="polite" className="mt-2 space-y-1">
          {searching.isError && <p role="alert" className="text-xs text-red-700">{searching.error.message || 'Không tìm được địa chỉ. Vui lòng thử lại.'}</p>}
          {searching.isSuccess && !searching.data.data.results.length && <p className="text-xs text-[#756A63]">Không có kết quả. Thử tên đường, phường hoặc địa chỉ cụ thể hơn.</p>}
          {searching.data?.data.results.map(place => <button key={place.placeId || `${place.latitude},${place.longitude}`} type="button" className="w-full text-left rounded-xl border border-[#E6DACD] bg-white p-3 text-sm hover:border-[#D35400] focus-visible:ring-2 focus-visible:ring-[#D35400]" onClick={() => selectPoint(place, place.address.slice(0, 255))}>
            <MapPin className="w-4 h-4 inline text-[#D35400] mr-1" />{place.address}
          </button>)}
        </div>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" isLoading={locating} onClick={locate} leftIcon={<Crosshair className="w-4 h-4" />}>Dùng vị trí hiện tại</Button>
        <Button type="button" size="sm" variant="ghost" disabled={!point || !geocoding} isLoading={reverse.isPending} onClick={resolveAddress}>Tra địa chỉ từ ghim</Button>
      </div>
      {locatedCampuses.length > 0 && <div>
        <label htmlFor={`${id}-campus`} className="block text-xs font-semibold mb-1.5">Chọn nhanh cơ sở đã có tọa độ</label>
        <select id={`${id}-campus`} value="" className={INPUT} onChange={e => {
          const campus = locatedCampuses.find(c => c.campusId === Number(e.target.value));
          if (campus) selectPoint({ latitude: campus.latitude!, longitude: campus.longitude! }, (campus.address || campus.campusName).slice(0, 255));
        }}><option value="">Chọn cơ sở...</option>{locatedCampuses.map(c => <option key={c.campusId} value={c.campusId}>{c.campusName}</option>)}</select>
      </div>}
      <Suspense fallback={<div className="h-64 rounded-xl bg-[#F3E9DD] animate-pulse" aria-label="Đang tải bản đồ" />}>
        <LocationMap point={point} focusPoint={focusPoint} editable={editable} onSelect={selectPoint} />
      </Suspense>
      <details className="text-xs text-[#756A63]">
        <summary className="cursor-pointer font-semibold">Nhập tọa độ thủ công</summary>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <label htmlFor={`${id}-lat`}>Vĩ độ (−90 đến 90)<input id={`${id}-lat`} inputMode="decimal" value={draft.latitude} className={`${INPUT} mt-1`} onChange={e => updateDraft({ latitude: e.target.value })} /></label>
          <label htmlFor={`${id}-lon`}>Kinh độ (−180 đến 180)<input id={`${id}-lon`} inputMode="decimal" value={draft.longitude} className={`${INPUT} mt-1`} onChange={e => updateDraft({ longitude: e.target.value })} /></label>
        </div>
        <Button type="button" size="sm" variant="ghost" className="mt-2" disabled={!point} onClick={() => setFocusPoint(point ? { ...point } : null)}>Xem tọa độ này</Button>
      </details>
      <div className="space-y-3">
        <label htmlFor={`${id}-address`} className="block text-xs font-semibold">Địa chỉ / mô tả điểm gặp <span aria-hidden="true">*</span>
          <input id={`${id}-address`} value={draft.address} maxLength={255} required placeholder="Ví dụ: Cổng chính, phía bên phải nhà bảo vệ" className={`${INPUT} mt-1.5`} onChange={e => updateDraft({ address: e.target.value })} />
        </label>
        <label htmlFor={`${id}-time`} className="block text-xs font-semibold">Ngày và giờ hẹn <span aria-hidden="true">*</span>
          <input id={`${id}-time`} type="datetime-local" value={draft.time} min={minimumTime} required className={`${INPUT} mt-1.5`} onChange={e => updateDraft({ time: e.target.value })} />
        </label>
        <p className="text-xs text-[#756A63]">Giờ hiển thị theo múi giờ của thiết bị. Chỉ đường sẽ dùng điểm hẹn đã lưu.</p>
      </div>
    </fieldset>
    <p className="text-[11px] text-[#756A63]">Tìm địa chỉ: <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer" className="underline">Geoapify</a> · Dữ liệu © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap contributors</a></p>
    {reverse.isError && <p role="alert" className="text-xs text-red-700">{reverse.error.message || 'Không tra được địa chỉ. Bạn có thể tự nhập.'}</p>}
    {!canEdit && <p role="alert" className="text-sm text-amber-800">Trạng thái giao dịch đã thay đổi; hiện không thể sửa điểm hẹn.</p>}
    {conflicted && !save.isPending && <div role="alert" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900 space-y-2">
      <p>Điểm hẹn hoặc trạng thái giao dịch vừa thay đổi. Bản đang sửa được giữ lại; hãy tải bản mới trước khi lưu tiếp.</p>
      <Button type="button" size="sm" variant="outline" isLoading={reloading} disabled={save.isPending} onClick={() => void reload()}>Tải bản mới (bỏ thay đổi đang sửa)</Button>
    </div>}
    {(formError || (save.isError && !conflicted)) && <p role="alert" className="text-sm text-red-700">{formError || save.error?.message || 'Không lưu được điểm hẹn. Vui lòng thử lại.'}</p>}
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onClose}>Hủy sửa</Button>
      <Button type="button" size="sm" leftIcon={<Save className="w-4 h-4" />} isLoading={save.isPending} disabled={!canEdit || busy || conflicted} onClick={() => void submit()}>Lưu điểm hẹn</Button>
    </div>
  </div>;
}
