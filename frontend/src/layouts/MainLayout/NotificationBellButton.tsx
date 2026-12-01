import { useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { NotificationList } from '@/features/notifications/components/NotificationList';
import type { NotificationBellButtonProps } from '@/types';
export function NotificationBellButton({ className = '' }: NotificationBellButtonProps) {
  const [open, setOpen] = useState(false); const container = useRef<HTMLDivElement>(null);
  const { user } = useAuth(); const query = useNotifications();
  useClickOutside(container, () => setOpen(false), open);
  if (!user) return null;
  const unread = query.data?.meta.unreadCount || 0;
  return <div ref={container} className={`relative ${className}`} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
    <button type="button" aria-label={`Thông báo${unread ? `, ${unread} chưa đọc` : ''}`} aria-expanded={open} onClick={() => setOpen(value => !value)} className="p-2 rounded-full text-[#756A63] hover:bg-[#F3E9DD] relative">
      <Bell className="w-5 h-5" />{unread > 0 && <span className="absolute -top-1 -right-1 rounded-full bg-[#D35400] text-white text-[9px] px-1">{unread > 99 ? '99+' : unread}</span>}
    </button>{open && <NotificationList onClose={() => setOpen(false)} />}
  </div>;
}
export default NotificationBellButton;
