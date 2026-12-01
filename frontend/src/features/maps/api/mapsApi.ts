import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse } from '@/types/api';
import type { CampusLocations, MapConfig, MapDistance, MapDistanceRequest, MapPoint, MapSearchResult, MeetingLocation, MeetingUpdate } from '../types';

export const mapsApi = {
  distance: (body: MapDistanceRequest): Promise<ApiResponse<MapDistance>> => axiosClient.post(ENDPOINTS.MAPS.DISTANCE, body),
  config: (signal?: AbortSignal): Promise<ApiResponse<MapConfig>> =>
    axiosClient.get(ENDPOINTS.MAPS.CONFIG, { signal }),
  campuses: (signal?: AbortSignal): Promise<ApiResponse<CampusLocations>> =>
    axiosClient.get(ENDPOINTS.MAPS.CAMPUSES, { signal }),
  search: (q: string, signal?: AbortSignal): Promise<ApiResponse<MapSearchResult>> =>
    axiosClient.get(ENDPOINTS.MAPS.SEARCH, { params: { q, country: 'vn', limit: 5 }, signal }),
  reverse: (point: MapPoint): Promise<ApiResponse<MapSearchResult>> =>
    axiosClient.get(ENDPOINTS.MAPS.REVERSE, { params: point }),
  meeting: (id: number, signal?: AbortSignal): Promise<ApiResponse<MeetingLocation>> =>
    axiosClient.get(ENDPOINTS.EXCHANGE.MEETING(id), { signal }),
  saveMeeting: (id: number, body: MeetingUpdate): Promise<ApiResponse<MeetingLocation>> =>
    axiosClient.put(ENDPOINTS.EXCHANGE.MEETING(id), body),
};
