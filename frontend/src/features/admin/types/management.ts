export type UserStatus = 'ACTIVE' | 'LOCKED' | 'PENDING_VERIFICATION';
export type UserRole = 'MEMBER' | 'ADMIN';
export type UserAction = 'LOCK' | 'UNLOCK' | 'WARN';
export interface LiveAdminUser {
  userId: number; email: string; fullName: string; studentCode: string;
  universityId: number; campusId: number | null; phone: string | null;
  trustScore: number; status: UserStatus; role: UserRole; bannedReason: string | null;
  createdAt: string; notes?: { noteId: number; adminId: number; note: string; createdAt: string }[];
}
export interface UserSearch { q: string; status: UserStatus | ''; universityId?: number; page: number }
export type CatalogResource = 'universities' | 'campuses' | 'subjects' | 'categories';
export interface CatalogRow {
  universityId?: number; universityName?: string; campusId?: number; campusName?: string;
  subjectId?: number; subjectName?: string; subjectCode?: string; categoryId?: number;
  categoryName?: string; parentId?: number | null; address?: string | null;
}
export interface CatalogField { key: keyof CatalogRow; label: string; max?: number; required?: boolean; relation?: CatalogResource }
export interface CatalogDefinition { title: string; id: keyof CatalogRow; name: keyof CatalogRow; fields: CatalogField[] }
export interface CatalogEditorProps { resource: CatalogResource; id: number | null; onClose: () => void }
export interface CatalogFormProps extends CatalogEditorProps { initial?: CatalogRow; onBusyChange: (busy: boolean) => void }
export interface CampusPointFormProps extends CampusLocationProps { initial: import('@/features/maps/types').MapPoint | null; onBusyChange: (busy: boolean) => void }
export interface UserActionBody { action: UserAction; reason: string }
export interface BatchRequest { ids: number[]; decision: 'approve' | 'reject'; reasons: string[] }
export interface AnnouncementAttempt { fingerprint: string; body: AnnouncementBody }
export interface UserInspectorProps { userId: number; onClose: () => void }
export interface CampusLocationProps { campusId: number; onClose: () => void }
export interface AnnouncementBody { requestId: string; title: string; message: string; userIds?: number[] }
export interface AnnouncementResult { announcementId: number; recipientCount: number; replayed: boolean }
export interface AdminLog { logId: number; actorId: number; actorName: string; action: string; targetType: string; targetId: number | null; summary: string; createdAt: string }
export interface LogSearch { actorId?: number; action: string; page: number }
export interface PageControlsProps { page: number; totalPages: number; pending?: boolean; onChange: (page: number) => void }
export interface QueryFeedbackProps { loading: boolean; error: boolean; empty?: boolean; onRetry: () => void }
