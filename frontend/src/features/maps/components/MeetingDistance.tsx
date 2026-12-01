import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useMapDistance } from '../hooks/useMaps';
import { parsePoint } from '../utils/meeting';
import type { MeetingDistanceProps } from '../types';

export function MeetingDistance({ destination }: MeetingDistanceProps) {
  const [latitude, setLatitude] = useState(''), [longitude, setLongitude] = useState('');
  const [gpsError, setGpsError] = useState(''), [locating, setLocating] = useState(false);
  const active = useRef(true), revision = useRef(0); const mutation = useMapDistance();
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const origin = parsePoint(latitude, longitude);
  const showResult = origin && mutation.variables?.from.latitude === origin.latitude && mutation.variables.from.longitude === origin.longitude;
  const locate = () => {
    if (!navigator.geolocation) { setGpsError('Trình duyệt chưa hỗ trợ định vị. Bạn có thể nhập tọa độ.'); return; }
    setLocating(true); setGpsError(''); const requestRevision = revision.current;
    navigator.geolocation.getCurrentPosition(position => {
      if (!active.current) return; setLocating(false);
      if (revision.current !== requestRevision) return;
      const from = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setLatitude(String(from.latitude)); setLongitude(String(from.longitude)); mutation.mutate({ from, to: destination });
    }, () => { if (active.current) { setLocating(false); setGpsError('Không lấy được vị trí. Hãy nhập tọa độ để tính khoảng cách.'); } }, { timeout: 10_000, maximumAge: 60_000, enableHighAccuracy: false });
  };
  return <details className="rounded-xl border border-[#E6DACD] p-3 text-xs space-y-3">
    <summary className="cursor-pointer font-semibold">Tính khoảng cách đến điểm hẹn</summary>
    <p className="text-text-muted mt-3">Khoảng cách đường chim bay, không phải quãng đường lái xe. Tọa độ hiện tại chỉ được lấy khi bạn bấm nút và cấp quyền.</p>
    <div className="grid grid-cols-2 gap-2"><label>Vĩ độ xuất phát<input className="ui-input mt-1" value={latitude} inputMode="decimal" onChange={e => { revision.current++; setLatitude(e.target.value); }} /></label><label>Kinh độ xuất phát<input className="ui-input mt-1" value={longitude} inputMode="decimal" onChange={e => { revision.current++; setLongitude(e.target.value); }} /></label></div>
    <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!origin || mutation.isPending} isLoading={mutation.isPending} onClick={() => { if (origin) mutation.mutate({ from: origin, to: destination }); }}>Tính khoảng cách</Button><Button size="sm" variant="ghost" disabled={mutation.isPending} isLoading={locating} onClick={locate}>Dùng vị trí hiện tại để tính</Button></div>
    {showResult && mutation.data && <p role="status" className="text-sm font-semibold text-[#1E824C]">Cách điểm hẹn khoảng {mutation.data.data.distanceMeters >= 1000 ? `${(mutation.data.data.distanceMeters / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} km` : `${Math.round(mutation.data.data.distanceMeters)} m`} (đường chim bay).</p>}
    {(gpsError || mutation.isError) && <p role="alert" className="text-red-700">{gpsError || mutation.error?.message}</p>}
  </details>;
}
