import type {
  AdminAuditFilter,
  AdminCatalogFilter,
  AdminDashboardFilter,
  AdminPendingPostFilter,
  AdminReportFilter,
  AdminUserFilter,
} from '../types';

export const adminKeys = {
  all: ['admin'] as const,
  liveItems:(page:number)=>[...adminKeys.all,'live-items',page] as const,
  liveReports:(status:string,targetType:string,page:number)=>[...adminKeys.all,'live-reports',status,targetType,page] as const,
  liveDashboard:(days:number)=>[...adminKeys.all,'live-dashboard',days] as const,
  stats: (filters?: Partial<AdminDashboardFilter>) =>
    [...adminKeys.all, 'stats', filters] as const,
  pendingItems: (filters?: Partial<AdminPendingPostFilter>) =>
    [...adminKeys.all, 'pendingItems', filters] as const,
  reports: (filters?: Partial<AdminReportFilter>) =>
    [...adminKeys.all, 'reports', filters] as const,
  users: (filters?: Partial<AdminUserFilter>) =>
    [...adminKeys.all, 'users', filters] as const,
  userDetail: (id: string | null) =>
    [...adminKeys.all, 'userDetail', id] as const,
  catalog: (filters?: Partial<AdminCatalogFilter>) =>
    [...adminKeys.all, 'catalog', filters] as const,
  logs: (filters?: Partial<AdminAuditFilter>) =>
    [...adminKeys.all, 'logs', filters] as const,
};
