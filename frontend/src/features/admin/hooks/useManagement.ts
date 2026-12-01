import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { postKeys } from '@/features/posts/hooks/postKeys';
import { profileKeys } from '@/features/profile/hooks/profileKeys';
import { mapKeys } from '@/features/maps/hooks/mapKeys';
import { notificationKeys } from '@/features/notifications/hooks/notificationKeys';
import { managementApi } from '../api/managementApi';
import { managementKeys } from './managementKeys';
import type { CatalogResource, CatalogRow, LogSearch, UserSearch } from '../types/management';

export const useManagedUsers = (params: UserSearch) => useQuery({ queryKey: managementKeys.users(params), queryFn: () => managementApi.users(params) });
export const useManagedUser = (id: number | null) => useQuery({ queryKey: managementKeys.user(id), queryFn: () => managementApi.user(id!), enabled: id !== null });
export const useManagedCatalog = (resource: CatalogResource, page: number, universityId?: number) => useQuery({ queryKey: managementKeys.catalog(resource, page, universityId), queryFn: () => managementApi.catalog(resource, page, universityId) });
export const useCatalogDetail = (resource: CatalogResource, id: number | null) => useQuery({ queryKey: managementKeys.detail(resource, id), queryFn: () => managementApi.catalogDetail(resource, id!), enabled: id !== null });
export const useCatalogOptions = (resource: CatalogResource, enabled = true) => useQuery({
  queryKey: managementKeys.options(resource), enabled,
  queryFn: async () => {
    const rows: CatalogRow[] = [];
    for (let page = 0; ; page++) {
      const response = await managementApi.catalog(resource, page);
      rows.push(...response.data);
      if (!response.meta.hasNextPage) return rows;
    }
  }, staleTime: 60_000,
});
export const useAuditLogs = (params: LogSearch) => useQuery({ queryKey: managementKeys.logs(params), queryFn: () => managementApi.logs(params) });
export const useSystemHealth = () => useQuery({ queryKey: managementKeys.health, queryFn: managementApi.health, retry: false, staleTime: 30_000 });

/** All management writes refresh both private Admin views and affected public catalog/item views. */
export function useManagementMutation<T, R>(action: (body: T) => Promise<R>, message: string) {
  const cache = useQueryClient();
  const { showToast } = useToast();
  return useMutation({ mutationFn: action,
    onSuccess: async () => {
      await Promise.all([managementKeys.all, postKeys.all, profileKeys.all, mapKeys.all, notificationKeys.all].map(queryKey => cache.invalidateQueries({ queryKey })));
      showToast({ type: 'success', message });
    },
    onError: (error: Error) => showToast({ type: 'error', message: error.message || 'Không lưu được thay đổi.' }),
  });
}
