import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { notificationApi } from '../api/notificationApi';
import { notificationKeys } from './notificationKeys';
export const useNotifications = (page = 0, unread = false) => {
  const { user } = useAuth();
  return useQuery({ queryKey: notificationKeys.list(Number(user?.id), page, unread), queryFn: ({ signal }) => notificationApi.list(page, unread, signal), enabled: Boolean(user), staleTime: 30_000, refetchOnWindowFocus: true });
};
export function useReadNotifications() {
  const cache = useQueryClient(); const { showToast } = useToast();
  return useMutation({ mutationFn: (id: number | null) => id === null ? notificationApi.readAll() : notificationApi.read(id),
    onSuccess: () => cache.invalidateQueries({ queryKey: notificationKeys.all }),
    onError: (error: Error) => showToast({ type: 'error', message: error.message || 'Chưa đánh dấu được thông báo.' }),
  });
}
