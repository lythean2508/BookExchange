import { BackendItem, BackendTradeType } from './catalog';

export type PostListViewMode = 'grid' | 'list';
export type PostSortId = 'newest' | 'nearest' | 'reputation' | 'price_asc';
export type PostConditionRangeId = 'above-90' | '70-90' | 'below-70' | '';
export type PostPriceRangeId = 'free' | 'under-30' | '30-70' | 'over-70' | '';

export interface PostListFilterState {
  query: string;
  type: BackendTradeType | 'ALL';
  category: string;
  campuses: string[];
  courseCode: string;
  faculties: string[];
  priceRange: PostPriceRangeId;
  conditionRange: PostConditionRangeId;
  tag: string;
  sort: PostSortId;
  view: PostListViewMode;
  page: number;
}

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

export interface PostFilterSidebarProps {
  filters: PostListFilterState;
  courseInputRef?: React.RefObject<HTMLInputElement | null>;
  onChangeType: (type: BackendTradeType | 'ALL') => void;
  onToggleCampus: (campusId: string) => void;
  onCourseCodeChange: (courseCode: string) => void;
  onToggleFaculty: (facultyId: string) => void;
  onSelectPriceRange: (rangeId: PostPriceRangeId) => void;
  onSelectConditionRange: (conditionId: PostConditionRangeId) => void;
  onResetFilters: () => void;
  className?: string;
}

export interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[];
  onClearAll: () => void;
  className?: string;
}

export interface PostSortToolbarProps {
  sort: PostSortId;
  viewMode: PostListViewMode;
  totalItems: number;
  pageSize: number;
  onSortChange: (sort: PostSortId) => void;
  onViewModeChange: (mode: PostListViewMode) => void;
  onOpenMobileFilter?: () => void;
  activeFilterCount?: number;
  className?: string;
}

export interface PostListCardProps {
  item: BackendItem;
  viewMode?: PostListViewMode;
  onSelect: (item: BackendItem) => void;
  onQuickAction: (item: BackendItem) => void;
  className?: string;
}

export interface PostListPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export interface PostListHeaderProps {
  breadcrumbItems: string[];
  title: string;
  totalItems: number;
  className?: string;
}
