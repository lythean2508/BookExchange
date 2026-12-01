import { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './map.css';
import { Button } from '@/components/ui/Button';
import type { LocationMapProps } from '../types';

// A starting viewport only; no marker is selected until the user chooses a point.
const START: L.LatLngTuple = [10.7737261, 106.7166008];
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export default function LocationMap({ point, focusPoint, editable = false, onSelect }: LocationMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const selectRef = useRef(onSelect);
  const editableRef = useRef(editable);
  const [tileError, setTileError] = useState(false);
  useEffect(() => { selectRef.current = onSelect; editableRef.current = editable; }, [onSelect, editable]);
  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current, { center: START, zoom: 11, scrollWheelZoom: false });
    mapRef.current = map;
    L.tileLayer(TILE_URL, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).on('tileerror', () => setTileError(true)).addTo(map);
    map.on('click', (event: L.LeafletMouseEvent) => {
      if (editableRef.current) {
        const position = event.latlng.wrap();
        selectRef.current?.({ latitude: position.lat, longitude: position.lng });
      }
    });
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(container.current);
    return () => { observer.disconnect(); markerRef.current = null; mapRef.current = null; map.remove(); };
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!point) { markerRef.current?.remove(); markerRef.current = null; return; }
    if (!markerRef.current) {
      const marker = L.marker([point.latitude, point.longitude], {
        draggable: editable, title: 'Điểm hẹn đã chọn', alt: 'Ghim điểm hẹn',
        icon: L.divIcon({ className: 'meeting-pin', html: '<span aria-hidden="true"></span>', iconSize: [30, 38], iconAnchor: [15, 38] }),
      }).addTo(map);
      marker.on('dragend', () => {
        if (!editableRef.current) return;
        const position = marker.getLatLng().wrap();
        selectRef.current?.({ latitude: position.lat, longitude: position.lng });
      });
      markerRef.current = marker;
    } else markerRef.current.setLatLng([point.latitude, point.longitude]);
    if (editable) markerRef.current.dragging?.enable(); else markerRef.current.dragging?.disable();
  }, [point, editable]);
  useEffect(() => {
    if (focusPoint) mapRef.current?.setView([focusPoint.latitude, focusPoint.longitude], 16, { animate: false });
  }, [focusPoint]);
  return <div className="space-y-2">
    <div ref={container} role="region" aria-label={editable ? 'Bản đồ chọn điểm hẹn' : 'Bản đồ điểm hẹn đã lưu'} className="meeting-map" />
    {editable && <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="outline" onClick={() => {
        const position = mapRef.current?.getCenter().wrap();
        if (position) onSelect?.({ latitude: position.lat, longitude: position.lng });
      }}>Chọn điểm giữa bản đồ</Button>
      <span className="text-xs text-[#756A63]">Bấm bản đồ hoặc kéo ghim. Dùng +/− để thu phóng.</span>
    </div>}
    {tileError && <p role="status" className="text-xs text-amber-800">Chưa tải được một số ô bản đồ. Bạn vẫn có thể tìm địa chỉ hoặc nhập tọa độ bên dưới.</p>}
  </div>;
}
