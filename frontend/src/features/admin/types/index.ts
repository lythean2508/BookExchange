import type {MemberReportDTO} from '@/types/api';
export type LiveAdminReport=MemberReportDTO&{reporterId:number;resolvedBy:number|null};
export type AdminCampusScope = 'ALL' | 'KTX_B' | 'KTX_A' | 'THU_DUC';
export type AdminDateRange = '7D' | 'TODAY' | '30D';

export interface AdminDashboardFilter {
  campus: AdminCampusScope;
  range: AdminDateRange;
}

export interface AdminDailyTrendPoint {
  day: string;
  label: string;
  newPosts: number;
  completedTrades: number;
  isPeak?: boolean;
}

export interface AdminSubjectDemandItem {
  courseCode: string;
  title: string;
  searches: number;
  liquidityPercent: number;
}

export interface AdminDashboardStats {
  rangeLabel: string;
  campusLabel: string;
  semesterLabel: string;
  pendingPostsCount: number;
  pendingReportsCount: number;
  kpis: {
    newPostsCount: number;
    newPostsGrowthText: string;
    completionRatePercent: number;
    completedTradesCount: number;
    freeItemsConnectedCount: number;
    freeItemsShareText: string;
    pendingReportsCount: number;
    pendingReportsNote: string;
  };
  weeklyTrend: AdminDailyTrendPoint[];
  highDemandSubjects: AdminSubjectDemandItem[];
}

export interface AdminCommandBannerProps {
  campusLabel: string;
  onExportReport: () => void;
  onOpenAnnouncementModal: () => void;
  className?: string;
}

export interface AdminKpiCardsProps {
  kpis: AdminDashboardStats['kpis'];
  onOpenReports?: () => void;
  className?: string;
}

export interface WeeklyTrendChartProps {
  rangeLabel: string;
  newPostsTotal: number;
  completedTradesTotal: number;
  data: AdminDailyTrendPoint[];
  className?: string;
}

export interface HighDemandSubjectsCardProps {
  semesterLabel: string;
  subjects: AdminSubjectDemandItem[];
  className?: string;
}

export interface AdminAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export type AdminPostCategoryTab = 'ALL' | 'TEXTBOOK' | 'SUPPLIES' | 'ELECTRONICS';
export type AdminPostTradeFilter = 'ALL' | 'FREE' | 'EXCHANGE' | 'SALE';
export type AdminPostSortOption = 'NEWEST' | 'OLDEST' | 'HIGHEST_TRUST';
export type AdminPostModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AdminPendingPostGalleryImage {
  id: string;
  label: string;
  url: string;
}

export interface AdminPendingPostAuthor {
  userId: number;
  fullName: string;
  studentCode: string;
  isEduEmailVerified: boolean;
  email: string;
  maskedPhone: string;
  dormPoint: string;
  trustScore: number;
  reviewCount: number;
  completedTrades: number;
  violationReports: number;
  activeMonths: number;
}

export interface AdminSafeScanResult {
  isValid: boolean;
  headline: string;
  detail: string;
}

export interface AdminPendingPost {
  id: string;
  code: string;
  title: string;
  category: Exclude<AdminPostCategoryTab, 'ALL'>;
  categoryLabel: string;
  tradeType: Exclude<AdminPostTradeFilter, 'ALL'>;
  tradeLabel: string;
  priceText: string;
  priceValue?: number;
  exchangeTarget?: string;
  secondaryHint?: string;
  conditionPercent: number;
  conditionBadge: string;
  conditionLabel: string;
  conditionDetail: string;
  courseCode: string;
  facultyName: string;
  universityBadge: string;
  campusScope: Exclude<AdminCampusScope, 'ALL'>;
  campusLabel: string;
  tags: string[];
  studentMessage: string;
  submittedAtLabel: string;
  submittedMinutesAgo: number;
  status: AdminPostModerationStatus;
  images: AdminPendingPostGalleryImage[];
  author: AdminPendingPostAuthor;
  safeScan: AdminSafeScanResult;
  rejectionReasons?: string[];
  adminNote?: string;
}

export interface AdminPendingPostFilter {
  search: string;
  category: AdminPostCategoryTab;
  tradeType: AdminPostTradeFilter;
  sort: AdminPostSortOption;
  campus: AdminCampusScope;
  conditionMin?: number;
  onlySafeScanValid?: boolean;
  page: number;
  size: number;
}

export interface AdminPendingCategoryCounts {
  ALL: number;
  TEXTBOOK: number;
  SUPPLIES: number;
  ELECTRONICS: number;
}

export interface AdminPendingPostsResponseData {
  items: AdminPendingPost[];
  total: number;
  totalPendingGlobal: number;
  page: number;
  size: number;
  totalPages: number;
  categoryCounts: AdminPendingCategoryCounts;
}

export interface AdminModerationPayload {
  decision: 'approve' | 'reject';
  reasons?: string[];
  note?: string;
}

export interface AdminBatchModerationPayload {
  ids: string[];
  decision: 'approve' | 'reject';
  reasons?: string[];
  note?: string;
}

export interface AdminPostFilterBarProps {
  totalPending: number;
  selectedCount: number;
  campusLabel: string;
  filter: AdminPendingPostFilter;
  categoryCounts: AdminPendingCategoryCounts;
  isBatchPending?: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (category: AdminPostCategoryTab) => void;
  onTradeTypeChange: (tradeType: AdminPostTradeFilter) => void;
  onSortChange: (sort: AdminPostSortOption) => void;
  onToggleConditionFilter: (conditionMin: number | undefined) => void;
  onToggleSafeScanFilter: (onlyValid: boolean) => void;
  onClearSelection: () => void;
  onBatchApprove: () => void;
  className?: string;
}

export interface AdminPostTableProps {
  items: AdminPendingPost[];
  selectedIds: string[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
  isLoading: boolean;
  isError: boolean;
  moderatingId?: string | null;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onInspect: (post: AdminPendingPost) => void;
  onApprove: (post: AdminPendingPost) => void;
  onRejectQuick: (post: AdminPendingPost) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

export interface AdminPostReviewModalProps {
  post: AdminPendingPost | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onApprove: (post: AdminPendingPost, note: string) => void;
  onReject: (post: AdminPendingPost, reasons: string[], note: string) => void;
  onViewProfile: (post: AdminPendingPost) => void;
}

export interface AdminPostReviewModalBodyProps {
  post: AdminPendingPost;
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: (post: AdminPendingPost, note: string) => void;
  onReject: (post: AdminPendingPost, reasons: string[], note: string) => void;
  onViewProfile: (post: AdminPendingPost) => void;
}

export type AdminReportStatus = 'PENDING' | 'RESOLVED' | 'DISMISSED';
export type AdminReportSeverity = 'CRITICAL' | 'WARNING' | 'SPAM';
export type AdminReportReasonCode =
  | 'ALL'
  | 'MOMO_DEPOSIT'
  | 'WRONG_DESCRIPTION'
  | 'SPAM'
  | 'UNSAFE_MEETUP'
  | 'RESTRICTED_DOCS';

export type AdminReportSanctionAction =
  | 'HIDE_POST'
  | 'WARN_AND_DEDUCT'
  | 'TEMP_SUSPEND_7D'
  | 'BAN_ACCOUNT'
  | 'DISMISS';

export type AdminReportTargetKind = 'POST' | 'ACCOUNT' | 'DOCUMENT';
export type AdminReportReporterKind = 'STUDENT' | 'SYSTEM' | 'STAFF';

export interface AdminReportEvidenceItem {
  id: string;
  label: string;
  caption: string;
  capturedAt: string;
  url: string;
}

export interface AdminReportChatExcerpt {
  id: string;
  sender: string;
  isAccused: boolean;
  timestamp: string;
  message: string;
  isFlagged?: boolean;
}

export interface AdminReportSystemLog {
  id: string;
  timestamp: string;
  event: string;
  detail: string;
}

export interface AdminViolationReport {
  id: string;
  code: string;
  submittedAtLabel: string;
  elapsedMinutes: number;
  slaLimitMinutes: number;
  status: AdminReportStatus;
  severity: AdminReportSeverity;
  reasonCode: Exclude<AdminReportReasonCode, 'ALL'>;
  reasonTitle: string;
  summary: string;
  evidenceLabel: string;
  hasImageEvidence: boolean;
  evidences: AdminReportEvidenceItem[];
  chatExcerpts: AdminReportChatExcerpt[];
  systemLogs: AdminReportSystemLog[];
  primaryActionLabel: string;
  defaultSanction: Exclude<AdminReportSanctionAction, 'DISMISS'>;
  campusScope: Exclude<AdminCampusScope, 'ALL'>;
  target: {
    kind: AdminReportTargetKind;
    title: string;
    subWarning?: string;
    accountHandle: string;
    studentInfo: string;
    thumbnailUrl?: string;
    isVerifiedStudent: boolean;
    trustScore: number;
    priorViolations: number;
    postCode?: string;
  };
  reporter: {
    kind: AdminReportReporterKind;
    name: string;
    badgeLabel: string;
  };
  resolution?: {
    action: AdminReportSanctionAction;
    actionLabel: string;
    note: string;
    handledAtLabel: string;
    handledBy: string;
  };
}

export interface AdminReportFilter {
  status: AdminReportStatus;
  search: string;
  reasonCode: AdminReportReasonCode;
  campus: AdminCampusScope;
  page: number;
  size: number;
}

export interface AdminReportStatusCounts {
  PENDING: number;
  RESOLVED: number;
  DISMISSED: number;
}

export interface AdminReportListResponseData {
  items: AdminViolationReport[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
  avgResponseMinutes: number;
  statusCounts: AdminReportStatusCounts;
}

export interface AdminReportActionPayload {
  action: AdminReportSanctionAction;
  note?: string;
}

export interface AdminReportBannerToolbarProps {
  pendingCount: number;
  avgResponseMinutes: number;
  filter: AdminReportFilter;
  statusCounts: AdminReportStatusCounts;
  isRefreshing?: boolean;
  onStatusChange: (status: AdminReportStatus) => void;
  onSearchChange: (search: string) => void;
  onReasonChange: (reason: AdminReportReasonCode) => void;
  onRefresh: () => void;
  className?: string;
}

export interface AdminReportTableProps {
  items: AdminViolationReport[];
  activeStatus: AdminReportStatus;
  page: number;
  size: number;
  total: number;
  totalPages: number;
  isLoading: boolean;
  isError: boolean;
  actingReportId?: string | null;
  onInspectEvidence: (report: AdminViolationReport) => void;
  onQuickDismiss: (report: AdminViolationReport) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

export interface AdminReportEvidenceModalProps {
  report: AdminViolationReport | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmitAction: (
    report: AdminViolationReport,
    action: AdminReportSanctionAction,
    note: string
  ) => void;
}

export interface AdminReportEvidenceModalBodyProps {
  report: AdminViolationReport;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmitAction: (
    report: AdminViolationReport,
    action: AdminReportSanctionAction,
    note: string
  ) => void;
}

export type AdminUserVerificationStatus = 'VERIFIED' | 'UNVERIFIED' | 'SUSPENDED';
export type AdminUserStatusTab = 'ALL' | AdminUserVerificationStatus;
export type AdminUserFacultyFilter = 'ALL' | 'KTPM' | 'KHMT' | 'KTMT' | 'HTTT' | 'EXTERNAL';
export type AdminUserActionType = 'WARN' | 'SUSPEND' | 'UNSUSPEND' | 'VERIFY_MANUAL';
export type AdminUserDetailTab = 'POSTS' | 'REVIEWS' | 'VIOLATIONS';

export interface AdminUserPostRecord {
  id: string;
  title: string;
  subtitle: string;
  thumbnailUrl: string;
  categoryLabel: string;
  tradeType: 'EXCHANGE' | 'SALE' | 'FREE';
  tradeLabel: string;
  priceText: string;
  status: 'AVAILABLE' | 'MEETING' | 'HIDDEN';
  statusLabel: string;
  targetPostId: string;
}

export interface AdminUserReviewRecord {
  id: string;
  reviewerName: string;
  reviewerFaculty: string;
  rating: number;
  comment: string;
  itemTitle: string;
  createdAtLabel: string;
}

export interface AdminUserViolationRecord {
  id: string;
  reportCode: string;
  reasonTitle: string;
  severity: AdminReportSeverity;
  outcomeLabel: string;
  createdAtLabel: string;
}

export interface AdminUserItem {
  id: string;
  fullName: string;
  initials: string;
  avatarTone: 'emerald' | 'peach' | 'slate' | 'amber' | 'danger';
  studentCode?: string;
  email: string;
  phoneMasked: string;
  isSmsOtpVerified: boolean;
  universityName: string;
  facultyCode: Exclude<AdminUserFacultyFilter, 'ALL'>;
  facultyLabel: string;
  facultyFullName: string;
  campusScope: Exclude<AdminCampusScope, 'ALL'>;
  dormLocation: string;
  dormDetail: string;
  trustScore: number | null;
  reviewCount: number;
  trustSummary: string;
  isNewMember?: boolean;
  isExternalAccount?: boolean;
  violationReportsCount: number;
  activePostsCount: number;
  pendingPostsCount?: number;
  removedPostsCount?: number;
  completedTradesCount: number;
  activityPrimaryText: string;
  activityPrimaryTone: 'default' | 'amber' | 'danger';
  activitySecondaryText: string;
  status: AdminUserVerificationStatus;
  joinedAtDate: string;
  joinedDurationLabel: string;
  adminNote: string;
  posts: AdminUserPostRecord[];
  reviews: AdminUserReviewRecord[];
  violations: AdminUserViolationRecord[];
}

export interface AdminUserFilter {
  status: AdminUserStatusTab;
  search: string;
  campus: AdminCampusScope;
  faculty: AdminUserFacultyFilter;
  page: number;
  size: number;
}

export interface AdminUserStatusCounts {
  ALL: number;
  VERIFIED: number;
  UNVERIFIED: number;
  SUSPENDED: number;
}

export interface AdminUserListResponseData {
  items: AdminUserItem[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
  statusCounts: AdminUserStatusCounts;
}

export interface AdminUserActionPayload {
  action: AdminUserActionType;
  reason?: string;
}

export interface AdminUserNotePayload {
  note: string;
}

export interface AdminUserFilterBarProps {
  totalAccounts: number;
  filter: AdminUserFilter;
  statusCounts: AdminUserStatusCounts;
  onStatusChange: (status: AdminUserStatusTab) => void;
  onSearchChange: (search: string) => void;
  onCampusChange: (campus: AdminCampusScope) => void;
  onFacultyChange: (faculty: AdminUserFacultyFilter) => void;
  onExportCsv: () => void;
  className?: string;
}

export interface AdminUserTableProps {
  items: AdminUserItem[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
  totalAccountsLabel: number;
  isLoading: boolean;
  isError: boolean;
  actingUserId?: string | null;
  onInspectUser: (user: AdminUserItem) => void;
  onUserAction: (user: AdminUserItem, action: AdminUserActionType) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

export interface AdminUserDetailModalProps {
  userId: string | null;
  isOpen: boolean;
  isMutating?: boolean;
  onClose: () => void;
  onUserAction: (user: AdminUserItem, action: AdminUserActionType) => void;
  onSaveNote: (userId: string, note: string) => Promise<void>;
  onNavigatePost: (postId: string) => void;
}

export interface AdminUserDetailModalBodyProps {
  user: AdminUserItem;
  isMutating: boolean;
  onClose: () => void;
  onUserAction: (user: AdminUserItem, action: AdminUserActionType) => void;
  onSaveNote: (userId: string, note: string) => Promise<void>;
  onNavigatePost: (postId: string) => void;
}

export type AdminCatalogMainTab = 'SUBJECTS' | 'CATEGORIES' | 'SUGGESTIONS';
export type AdminCatalogStatus = 'ACTIVE' | 'HIDDEN';
export type AdminCatalogStatusFilter = 'ALL' | AdminCatalogStatus;
export type AdminCategoryIconKey =
  | 'BOOKS'
  | 'DRAFTING'
  | 'LAPTOP'
  | 'ELECTRONICS'
  | 'DORM'
  | 'CUSTOM_SVG';

export interface AdminSubjectItem {
  id: string;
  code: string;
  name: string;
  syllabusSummary: string;
  departmentCode: string;
  departmentName: string;
  universityName: string;
  universityShortCode: string;
  activePostsCount: number;
  status: AdminCatalogStatus;
}

export interface AdminCategoryGroupItem {
  id: string;
  name: string;
  level: 1 | 2;
  parentId: string | null;
  parentName?: string;
  iconKey: AdminCategoryIconKey;
  customSvgName?: string;
  description: string;
  requireCourseCode: boolean;
  postsCount: number;
  status: AdminCatalogStatus;
}

export type AdminSuggestionKind = 'SUBJECT' | 'CATEGORY';
export type AdminSuggestionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AdminStudentCatalogSuggestion {
  id: string;
  kind: AdminSuggestionKind;
  proposedCode?: string;
  proposedName: string;
  departmentOrParent: string;
  reason: string;
  studentName: string;
  studentCode: string;
  dormLabel: string;
  votesCount: number;
  submittedAtLabel: string;
  status: AdminSuggestionStatus;
  adminNote?: string;
}

export interface AdminCatalogCounts {
  subjectsTotal: number;
  categoriesTotal: number;
  pendingSuggestionsCount: number;
}

export interface AdminCatalogOverviewResponse {
  counts: AdminCatalogCounts;
  subjects: {
    items: AdminSubjectItem[];
    total: number;
    page: number;
    size: number;
    totalPages: number;
  };
  categories: {
    items: AdminCategoryGroupItem[];
    total: number;
  };
  suggestions: {
    items: AdminStudentCatalogSuggestion[];
    total: number;
  };
}

export interface AdminCatalogFilter {
  tab: AdminCatalogMainTab;
  search: string;
  department: string;
  status: AdminCatalogStatusFilter;
  page: number;
  size: number;
}

export interface AdminSubjectFormPayload {
  code: string;
  name: string;
  departmentCode: string;
  departmentName: string;
  syllabusSummary: string;
  status: AdminCatalogStatus;
}

export interface AdminCategoryFormPayload {
  name: string;
  parentId: string | null;
  iconKey: AdminCategoryIconKey;
  customSvgName?: string;
  description: string;
  requireCourseCode: boolean;
  status: AdminCatalogStatus;
}

export interface AdminSuggestionDecisionPayload {
  decision: 'APPROVED' | 'REJECTED';
  note?: string;
}

export interface AdminCatalogToolbarProps {
  activeTab: AdminCatalogMainTab;
  counts: AdminCatalogCounts;
  filter: AdminCatalogFilter;
  departmentOptions: string[];
  onTabChange: (tab: AdminCatalogMainTab) => void;
  onSearchChange: (search: string) => void;
  onDepartmentChange: (department: string) => void;
  onStatusChange: (status: AdminCatalogStatusFilter) => void;
  onOpenCreateSubject: () => void;
  onOpenCreateCategory: () => void;
  className?: string;
}

export interface AdminSubjectTableProps {
  items: AdminSubjectItem[];
  page: number;
  size: number;
  total: number;
  totalDisplayLabel: number;
  totalPages: number;
  isLoading: boolean;
  isError: boolean;
  mutatingId?: string | null;
  onEditSubject: (subject: AdminSubjectItem) => void;
  onToggleStatus: (subject: AdminSubjectItem) => void;
  onNavigatePostsByCourse: (courseCode: string) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

export interface AdminCategoryGroupTableProps {
  items: AdminCategoryGroupItem[];
  isLoading: boolean;
  mutatingId?: string | null;
  onEditCategory: (category: AdminCategoryGroupItem) => void;
  onToggleStatus: (category: AdminCategoryGroupItem) => void;
  onOpenCreateCategory: () => void;
  className?: string;
}

export interface AdminSuggestionTableProps {
  items: AdminStudentCatalogSuggestion[];
  isLoading: boolean;
  mutatingId?: string | null;
  onApproveAndPrefill: (suggestion: AdminStudentCatalogSuggestion) => void;
  onQuickApprove: (suggestion: AdminStudentCatalogSuggestion) => void;
  onReject: (suggestion: AdminStudentCatalogSuggestion) => void;
  className?: string;
}

export interface AdminSubjectModalProps {
  subject: AdminSubjectItem | null;
  prefill?: Partial<AdminSubjectFormPayload> | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: AdminSubjectFormPayload, editingId?: string) => Promise<void>;
  onSuspendSubject?: (subject: AdminSubjectItem) => Promise<void>;
}

export interface AdminSubjectModalBodyProps {
  subject: AdminSubjectItem | null;
  prefill?: Partial<AdminSubjectFormPayload> | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: AdminSubjectFormPayload, editingId?: string) => Promise<void>;
  onSuspendSubject?: (subject: AdminSubjectItem) => Promise<void>;
}

export interface AdminCategoryModalProps {
  category: AdminCategoryGroupItem | null;
  prefill?: Partial<AdminCategoryFormPayload> | null;
  parentOptions: AdminCategoryGroupItem[];
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: AdminCategoryFormPayload, editingId?: string) => Promise<void>;
}

export interface AdminCategoryModalBodyProps {
  category: AdminCategoryGroupItem | null;
  prefill?: Partial<AdminCategoryFormPayload> | null;
  parentOptions: AdminCategoryGroupItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: AdminCategoryFormPayload, editingId?: string) => Promise<void>;
}

export type AdminAuditCategory =
  | 'ALL'
  | 'MODERATION'
  | 'REPORT'
  | 'USER'
  | 'CATALOG'
  | 'SYSTEM';

export type AdminAuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type AdminAuditSeverityFilter = 'ALL' | AdminAuditSeverity;

export interface AdminAuditChangeField {
  field: string;
  before: string;
  after: string;
}

export interface AdminAuditLogItem {
  id: string;
  code: string;
  category: Exclude<AdminAuditCategory, 'ALL'>;
  severity: AdminAuditSeverity;
  actionCode: string;
  actionLabel: string;
  summary: string;
  targetLabel: string;
  targetCode?: string;
  actorName: string;
  actorRole: string;
  isAutomated: boolean;
  campusScope: Exclude<AdminCampusScope, 'ALL'>;
  campusLabel: string;
  ipAddress: string;
  userAgentLabel: string;
  timestampLabel: string;
  relativeTimeLabel: string;
  changes: AdminAuditChangeField[];
}

export interface AdminAuditFilter {
  category: AdminAuditCategory;
  severity: AdminAuditSeverityFilter;
  search: string;
  campus: AdminCampusScope;
  page: number;
  size: number;
}

export interface AdminAuditCategoryCounts {
  ALL: number;
  MODERATION: number;
  REPORT: number;
  USER: number;
  CATALOG: number;
  SYSTEM: number;
}

export interface AdminAuditSummaryStats {
  totalEvents: number;
  securityAlertsCount: number;
  automatedEventsCount: number;
}

export interface AdminAuditListResponseData {
  items: AdminAuditLogItem[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
  categoryCounts: AdminAuditCategoryCounts;
  summaryStats: AdminAuditSummaryStats;
}

export interface AdminAuditToolbarProps {
  summaryStats: AdminAuditSummaryStats;
  filter: AdminAuditFilter;
  categoryCounts: AdminAuditCategoryCounts;
  isRefreshing?: boolean;
  onCategoryChange: (category: AdminAuditCategory) => void;
  onSeverityChange: (severity: AdminAuditSeverityFilter) => void;
  onSearchChange: (search: string) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  className?: string;
}

export interface AdminAuditTableProps {
  items: AdminAuditLogItem[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
  isLoading: boolean;
  isError: boolean;
  onInspectLog: (log: AdminAuditLogItem) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

export interface AdminAuditDetailModalProps {
  log: AdminAuditLogItem | null;
  isOpen: boolean;
  onClose: () => void;
}
export * from './management';
