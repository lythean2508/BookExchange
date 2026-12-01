export type NotificationKind = 'ITEM' | 'EXCHANGE' | 'REVIEW' | 'REPORT' | 'SYSTEM';
export interface UserNotification { notificationId: number; title: string; message: string; type: NotificationKind; referenceId: number | null; isRead: boolean; createdAt: string }
export interface NotificationListProps { onClose: () => void }
