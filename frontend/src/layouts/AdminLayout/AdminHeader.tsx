import { useNavigate } from 'react-router-dom';
import { Menu, Home, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/constants/routes';
import type { AdminHeaderProps } from '@/types';
import { NotificationBellButton } from '@/layouts/MainLayout/NotificationBellButton';
export function AdminHeader({
  onOpenMobileSidebar,
  className = '',
}: AdminHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <header
      className={`sticky top-0 z-30 bg-white/95 border-b border-border-card px-4 sm:px-7 h-[76px] flex items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileSidebar && (
          <button
            type="button"
            aria-label="Mở menu quản trị"
            className="lg:hidden ui-button ui-button-ghost !p-2"
            onClick={onOpenMobileSidebar}
          >
            <Menu size={20} />
          </button>
        )}
        <span className="p-2 rounded-xl bg-[#F1F0E7] text-[#49604A]">
          <ShieldCheck size={20} />
        </span>
        <div>
          <p className="font-semibold text-sm truncate">Quản trị UniPass</p>
          <p className="text-[10px] text-text-muted mt-0.5">
            Nội dung tốt, cộng đồng bền vững
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <NotificationBellButton />
        <span className="hidden sm:block text-right">
          <span className="block text-xs font-semibold">{user?.name}</span>
          <span className="block text-[10px] text-text-muted mt-1">
            Quản trị viên
          </span>
        </span>
        <button
          type="button"
          aria-label="Về trang chủ sinh viên"
          onClick={() => navigate(ROUTES.HOME)}
          className="ui-button ui-button-outline !p-2.5"
        >
          <Home size={18} />
        </button>
      </div>
    </header>
  );
}
export default AdminHeader;
