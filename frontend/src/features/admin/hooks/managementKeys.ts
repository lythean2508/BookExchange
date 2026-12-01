import type { CatalogResource, LogSearch, UserSearch } from '../types/management';
export const managementKeys = {
  all: ['admin'] as const,
  users: (params: UserSearch) => ['admin', 'managed-users', params] as const,
  user: (id: number | null) => ['admin', 'managed-user', id] as const,
  catalog: (resource: CatalogResource, page: number, universityId?: number) => ['admin', 'managed-catalog', resource, page, universityId] as const,
  options: (resource: CatalogResource) => ['admin', 'catalog-options', resource] as const,
  detail: (resource: CatalogResource, id: number | null) => ['admin', 'catalog-detail', resource, id] as const,
  logs: (params: LogSearch) => ['admin', 'audit', params] as const,
  health: ['system', 'health'] as const,
};
