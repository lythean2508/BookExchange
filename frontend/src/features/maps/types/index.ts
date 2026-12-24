import type { ExchangeRequest } from '@/features/posts/types';

export interface MapPoint { latitude: number; longitude: number }
export interface MapDistanceRequest { from: MapPoint; to: MapPoint }
export interface MapDistance { distanceMeters: number; distanceType: 'STRAIGHT_LINE' }
export interface MeetingDistanceProps { destination: MapPoint }
export interface MapConfig { geocodingEnabled: boolean; provider: string }
export interface MapPlace extends MapPoint { placeId: string; address: string }
export interface MapSearchResult { results: MapPlace[]; provider: string; attribution: string }
export interface CampusPoint {
  campusId: number; campusName: string; address: string;
  latitude: number | null; longitude: number | null;
}
export interface CampusLocations { content: CampusPoint[]; size: number; limit: number }
export interface MeetingLocation {
  requestId: number; address: string | null; meetingTime: string | null;
  latitude: number | null; longitude: number | null; version: number;
  updatedBy: number | null; updatedAt: string | null;
}
export interface MeetingUpdate extends MapPoint {
  address: string; meetingTime: string; expectedVersion: number;
}
export interface MeetingDraft { address: string; time: string; latitude: string; longitude: string }
export interface LocationMapProps {
  point: MapPoint | null;
  focusPoint: MapPoint | null;
  editable?: boolean;
  onSelect?: (point: MapPoint) => void;
}
export interface MeetingPanelProps { offer: ExchangeRequest; currentUserId: number; initiallyEditing?: boolean }
export interface MeetingEditorProps {
  meeting: MeetingLocation;
  canEdit: boolean;
  onClose: () => void;
  onSaved: () => void;
  onReload: () => Promise<MeetingLocation>;
}
export interface MeetingConflict { message: string; statusCode?: number }
