import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ClipboardCheck,
  ShieldAlert,
  Users,
  Shapes,
  History,
  User,
  LogOut,
  X,
} from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { AdminSidebarProps } from '@/types';

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  pendingPostsCount = 0,
  pendingReportsCount = 0,
  isOpenMobile = false,
  onCloseMobile,
  className = '',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Tổng quan',
      path: ROUTES.ADMIN.DASHBOARD,
      icon: <LayoutGrid className="w-4 h-4" />,
    },
    {
      id: 'posts',
      label: 'Duyệt tin đăng',
      path: ROUTES.ADMIN.POSTS,
      icon: <ClipboardCheck className="w-4 h-4" />,
      badge: pendingPostsCount,
      badgeTone: 'neutral' as const,
    },
    {
      id: 'reports',
      label: 'Báo cáo vi phạm',
      path: ROUTES.ADMIN.REPORTS,
      icon: <ShieldAlert className="w-4 h-4" />,
      badge: pendingReportsCount,
      badgeTone: 'danger' as const,
    },
    {
      id: 'users',
      label: 'Quản lý người dùng',
      path: ROUTES.ADMIN.USERS,
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'categories',
      label: 'Danh mục & Mã môn',
      path: ROUTES.ADMIN.CATEGORIES,
      icon: <Shapes className="w-4 h-4" />,
    },
    {
      id: 'logs',
      label: 'Nhật ký hệ thống',
      path: ROUTES.ADMIN.LOGS,
      icon: <History className="w-4 h-4" />,
    },
  ];

  const handleNavigate = (path: string) => {
    navigate(path);
    onCloseMobile?.();
  };

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      message: 'Đã đăng xuất khỏi Ban Quản Trị UniPass.',
    });
    navigate(ROUTES.AUTH.LOGIN);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-r border-[#EFE6DC] font-body">
      <div>
        {/* Brand Header */}
        <div className="h-[64px] px-5 border-b border-[#EFE6DC] flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate(ROUTES.HOME)}
            className="text-left cursor-pointer group"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-bold text-[17px] text-[#D35400] tracking-tight group-hover:text-[#B94600] transition-colors">
                SinhVienPass
              </span>
              <span className="px-1.5 py-0.2 rounded-md bg-[#FDF3E1] text-[#D35400] text-[9.5px] font-bold uppercase tracking-wider border border-[#F5D7B2]">
                PRO
              </span>
            </div>
            <span className="block text-[9.5px] font-bold tracking-[0.08em] text-[#756A63] uppercase -mt-0.5">
              BAN QUẢN TRỊ
            </span>
          </button>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Đóng menu quản trị"
              className="lg:hidden p-1.5 rounded-lg text-[#756A63] hover:bg-[#FAF6F0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="p-3.5">
          <div className="px-3 py-2 text-[10px] font-bold tracking-wider uppercase text-[#9E928A]">
            HỆ THỐNG QUẢN TRỊ
          </div>

          <nav className="space-y-1 mt-1" aria-label="Menu quản trị">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className={`w-full h-[40px] px-3 rounded-xl flex items-center justify-between text-[13px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FDF3E1] text-[#D35400] font-bold shadow-2xs'
                      : 'text-[#2D241E]/85 font-medium hover:bg-[#FAF6F0] hover:text-[#D35400]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={
                        isActive ? 'text-[#D35400]' : 'text-[#756A63]'
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${
                        item.badgeTone === 'danger'
                          ? 'bg-[#FBECEB] text-[#C0392B]'
                          : 'bg-[#F3E9DD] text-[#756A63]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Admin Account Footer */}
      <div className="p-3.5 border-t border-[#EFE6DC] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#9E3D00] text-white flex items-center justify-center shrink-0 shadow-warm-xs">
            <User className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-heading font-bold text-xs text-[#2D241E] truncate">
              {user?.name || 'BQT Ký Tú'}
            </span>
            <span className="text-[11px] text-[#756A63] truncate">
              Quản trị viên
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Đăng xuất"
          aria-label="Đăng xuất tài khoản quản trị"
          className="p-2 rounded-lg text-[#756A63] hover:text-[#C0392B] hover:bg-[#FBECEB] transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block w-[236px] shrink-0 ${className}`}>
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex lg:hidden animate-in fade-in-0 duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[260px] max-w-[85vw] h-full shadow-warm-lg"
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
