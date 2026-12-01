export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginatedMeta {
  unreadCount?: number;
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginatedMeta;
  timestamp: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  errorCode: string;
  message: string;
  errors?: ApiErrorDetail[];
  timestamp: string;
}

/**
 * Phản hồi thông báo chung từ API (theo schema Message trong OpenAPI)
 */
export interface ApiMessageResponse {
  message: string;
}

/**
 * Phản hồi trạng thái kết nối hệ thống & database (theo schema Health trong OpenAPI)
 */
export interface HealthCheckResponse {
  status: 'UP' | 'DOWN' | string;
  database?: string;
  timestamp?: string;
}

/* ---------- OpenAPI Sprint 5-8 Shared DTOs ---------- */

export type BackendReportTargetType = 'ITEM' | 'USER';
export type BackendReportReason =
  | 'SPAM'
  | 'FRAUD'
  | 'NO_SHOW'
  | 'COPYRIGHT'
  | 'INAPPROPRIATE'
  | 'OTHER';
export type BackendReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface CreateMemberReportRequest {
  targetType: BackendReportTargetType;
  targetId: number;
  reason: BackendReportReason;
  description: string;
}

export interface ReportImageDTO { imageId:number; position:number; url:string; contentType:string; sizeBytes:number; }

export interface MemberReportDTO {
  images?: ReportImageDTO[];
  reportId: number;
  targetType: BackendReportTargetType;
  targetId: number;
  targetLabel?: string | null;
  reason: BackendReportReason;
  description: string;
  status: BackendReportStatus;
  adminNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewRequest {
  rating: number;
  comment?: string | null;
}

export interface CreatedReviewDTO {
  reviewId: number;
  requestId: number;
  reviewerId: number;
  revieweeId: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface ReceivedReviewItemDTO {
  reviewId: number;
  reviewerName: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface ReceivedReviewsResponse {
  content: ReceivedReviewItemDTO[];
  trustScore: number;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ConversationCreateRequest {
  itemId: number;
  otherUserId: number;
}

export interface ConversationDTO {
  lastMessageContent?: string | null;
  lastMessageType?: 'TEXT' | 'IMAGE' | null;
  tradeType?: 'SALE' | 'EXCHANGE' | 'GIVEAWAY';
  conversationId: number;
  itemId: number;
  userOneId: number;
  userTwoId: number;
  lastMessageAt?: string | null;
  otherUser: {
    userId: number;
    fullName: string;
    avatar?: string | null;
  };
  item: {
    itemId: number;
    title: string;
    status: string;
  };
  unreadCount: number;
}

export interface ChatMessageCreateRequest {
  messageType: 'TEXT' | 'IMAGE';
  content: string;
}

export interface ChatMessageDTO {
  messageId: number;
  conversationId: number;
  senderId: number;
  messageType: 'TEXT' | 'IMAGE';
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessageCursorPage {
  content: ChatMessageDTO[];
  hasMore: boolean;
  nextAfterId: number;
}

export interface ReadReceiptRequest {
  throughMessageId: number;
}

export interface BackendAdminTopSubjectDTO {
  subjectId: number;
  universityId: number;
  subjectCode: string;
  subjectName: string;
  itemCount: number;
}

export interface BackendAdminDashboardDTO {
  newMembers: number;
  giveawayItems: number;
  giveawayShare: number;
  dailyItems: { day: string; count: number }[];
  from: string;
  to: string;
  newItems: number;
  pendingItems: number;
  openReports: number;
  reportedItems: number;
  exchangeRequests: number;
  completedExchanges: number;
  exchangeSuccessRate: number;
  topSubjects: BackendAdminTopSubjectDTO[];
}

export interface BackendItemModerationRequest {
  approve: boolean;
  reason?: string | null;
}

export interface BackendAdminReportModerationRequest {
  status: 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  adminNote?: string | null;
}
