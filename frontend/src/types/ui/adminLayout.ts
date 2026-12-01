import { AdminCampusScope, AdminDateRange } from '@/features/admin/types';

export interface AdminSidebarProps {
  pendingPostsCount?: number;
  pendingReportsCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export interface AdminHeaderProps {
  campus: AdminCampusScope;
  range: AdminDateRange;
  pendingReportsCount?: number;
  onCampusChange: (campus: AdminCampusScope) => void;
  onRangeChange: (range: AdminDateRange) => void;
  onOpenMobileSidebar?: () => void;
  className?: string;
}

export interface AdminLayoutOutletContext {
  campus: AdminCampusScope;
  range: AdminDateRange;
}
