import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { invalidateOfferRelatedQueries } from '@/features/offers/hooks/invalidateOfferQueries';
import { mapsApi } from '../api/mapsApi';
import type { MeetingConflict, MeetingUpdate } from '../types';
import { mapKeys } from './mapKeys';

export const useMeeting = (requestId: number, allowed: boolean) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: mapKeys.meeting(Number(user?.id), requestId),
    queryFn: ({ signal }) => mapsApi.meeting(requestId, signal),
    enabled: allowed && Boolean(user), staleTime: 15_000, retry: false,
    refetchOnWindowFocus: true,
  });
};

export const useSaveMeeting = (requestId: number) => {
  const { user } = useAuth();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (body: MeetingUpdate) => mapsApi.saveMeeting(requestId, body),
    onSuccess: async response => {
      // A late response must not restore private data after logout/account switch.
      if (!cache.getQueryState(mapKeys.meeting(Number(user?.id), requestId))) return;
      cache.setQueryData(mapKeys.meeting(Number(user?.id), requestId), response);
      await invalidateOfferRelatedQueries(cache);
    },
    onError: async (error: MeetingConflict) => {
      if (error.statusCode === 409) {
        await Promise.all([
          cache.invalidateQueries({ queryKey: mapKeys.meeting(Number(user?.id), requestId) }),
          invalidateOfferRelatedQueries(cache),
        ]);
      }
    },
  });
};

export const useMapConfig = () => useQuery({
  queryKey: mapKeys.config, queryFn: ({ signal }) => mapsApi.config(signal), staleTime: 60_000, retry: false,
});
export const useMapDistance = () => useMutation({ mutationFn: mapsApi.distance });
export const useCampusLocations = () => useQuery({
  queryKey: mapKeys.campuses, queryFn: ({ signal }) => mapsApi.campuses(signal), staleTime: 300_000, retry: false,
});
export const useMapSearch = (query: string, enabled: boolean) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: mapKeys.search(Number(user?.id), query),
    queryFn: ({ signal }) => mapsApi.search(query, signal),
    enabled: enabled && query.length >= 3 && query.length <= 200,
    staleTime: 300_000, retry: false,
  });
};
