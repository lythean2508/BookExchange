import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ArrowRightLeft,
  Flag,
  UserRound,
  LogOut,
  Check,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import type { ProfileSidebarProps, ProfileSidebarTab } from '../types';
export type { ProfileSidebarProps, ProfileSidebarTab } from '../types';

export function ProfileSidebar({
  fullName,
  phone,
  postsCount,
  offersCount,
  isVerified = false,
  activeTab = 'overview',
  onTabChange,
  onLogout,
  className = '',
}: ProfileSidebarProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const tabs = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
    {
      id: 'posts',
      label: 'Bài đăng của tôi',
      icon: Package,
      count: postsCount,
    },
    {
      id: 'offers',
      label: 'Đề xuất & giao dịch',
      icon: ArrowRightLeft,
      count: offersCount,
    },
    { id: 'reports', label: 'Báo cáo đã gửi', icon: Flag },
    { id: 'profile-security', label: 'Hồ sơ & bảo mật', icon: UserRound },
  ];
  const nav = (tab: ProfileSidebarTab) => {
    if (tab === 'reports') {
      navigate(ROUTES.PROFILE.MY_REPORTS);
      return;
    }
    if (onTabChange) {
      onTabChange(tab);
      return;
    }
    navigate(
      tab === 'offers'
        ? ROUTES.OFFERS.MY_OFFERS
        : `${ROUTES.PROFILE.ME}?tab=${tab === 'profile-security' ? 'security' : tab}`
    );
  };
  return (
    <aside className={`account-sidebar ui-panel !p-4 ${className}`}>
      <div className="flex items-center gap-3 p-2 pb-5 border-b border-border-card mb-3">
        <span className="w-11 h-11 rounded-2xl bg-[#E8EADC] text-[#456047] grid place-items-center font-heading font-bold shrink-0">
          {fullName.trim().charAt(0) || 'U'}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold text-sm truncate">
            {fullName || 'Tài khoản UniPass'}
          </h2>
          {isVerified ? (
            <p className="text-[10px] text-secondary-600 flex items-center gap-1">
              <Check size={12} /> Đã xác thực
            </p>
          ) : (
            <p className="text-[10px] text-text-muted mt-1">
              Không gian của bạn
            </p>
          )}
          {phone && (
            <p className="text-[10px] text-text-muted">
              {phone.slice(0, 2)}••••{phone.slice(-3)}
            </p>
          )}
        </div>
      </div>
      <nav aria-label="Tài khoản cá nhân">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            type="button"
            aria-current={activeTab === id ? 'page' : undefined}
            className="account-nav-item"
            onClick={() => nav(id as ProfileSidebarTab)}
          >
            <Icon size={17} strokeWidth={1.7} />
            <span>{label}</span>
            {count != null && (
              <span className="ml-auto text-[10px] bg-white/70 rounded-md px-1.5 py-0.5">
                {count}
              </span>
            )}
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="account-nav-item mt-3 !text-[#A34A38] border-t border-border-card !rounded-none !pt-4"
        onClick={() => {
          if (onLogout) onLogout();
          else {
            logout();
            navigate(ROUTES.HOME);
          }
        }}
      >
        <LogOut size={17} /> Đăng xuất
      </button>
    </aside>
  );
}
export default ProfileSidebar;
