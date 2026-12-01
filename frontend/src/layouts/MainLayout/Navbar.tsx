import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Sprout, LogIn } from 'lucide-react';
import { HeaderUser } from '@/types/ui/header';
import { LoginModal } from '@/components/auth';
import { CampusSearchBar } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { useItemCatalog } from '@/features/posts/hooks';
import { useMyItems } from '@/features/profile/hooks';
import { ROUTES } from '@/constants/routes';
import { UserProfile } from '@/features/profile/types';
import { UserMenuDropdown } from './UserMenuDropdown';
import { BrandMark } from '@/components/ui/BrandMark';
import { NotificationBellButton } from './NotificationBellButton';
import { MessageNavButton } from './MessageNavButton';

import type { NavbarProps } from '@/types/ui/header';
export type { NavbarProps } from '@/types/ui/header';

export const Navbar: React.FC<NavbarProps> = ({
  onSearch,
  onPostClick,
  onSelectItem,
}) => {
  const { data: catalog } = useItemCatalog();
  const { data: activePosts } = useMyItems({ status: 'AVAILABLE', size: 1 });
  const realCategories =
    catalog?.categories
      ?.filter((c) => typeof c === 'object')
      .map((c) =>
        typeof c === 'object'
          ? {
              id: String(c.id),
              name: c.name,
              slug: String(c.id),
              icon: 'book',
              hasDropdown: false,
            }
          : null
      )
      .filter((c) => c !== null) || [];
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, logout } = useAuth();
  const { showToast } = useToast();

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get('login') === 'true';
  });

  // Tự động mở LoginModal khi chuyển hướng từ Register hoặc có query param ?login=true
  useEffect(() => {
    const stateObj = location.state as { openLogin?: boolean } | null;
    if (
      !isAuthenticated &&
      (stateObj?.openLogin ||
        new URLSearchParams(location.search).get('login') === 'true')
    ) {
      const timer = setTimeout(() => {
        setIsLoginModalOpen(true);
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [location.state, location.search, isAuthenticated]);

  const handleOpenLogin = () => {
    setIsLoginModalOpen(true);
  };

  const handleLoginModalSuccess = (loggedInUser: HeaderUser) => {
    login({
      id: loggedInUser.id || `user-${Date.now()}`,
      email: loggedInUser.email || 'sinhvien@uit.edu.vn',
      name: loggedInUser.name,
      studentId: loggedInUser.studentId,
      school: loggedInUser.school,
      reputationRating: loggedInUser.reputationRating,
      avatarInitial: loggedInUser.avatarInitial,
      avatarUrl: loggedInUser.avatarUrl,
      role: loggedInUser.role || 'STUDENT',
    });
    setIsLoginModalOpen(false);
    showToast({
      type: 'success',
      message: `Chào mừng ${loggedInUser.name} (${loggedInUser.school}) đã đăng nhập!`,
    });
    if (loggedInUser.role === 'ADMIN') {
      navigate(ROUTES.ADMIN.DASHBOARD);
    }
  };

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      message: 'Đã đăng xuất tài khoản.',
    });
  };

  const userProfile: UserProfile | null = useMemo(() => {
    if (!user) return null;
    return {
      fullName: user.name,
      avatarUrl: user.avatarUrl,
      email: user.email,
      campusLocation: user.school || 'Tài khoản UniPass',
      isVerifiedStudent: false,
      stats: {
        activePostsCount: activePosts?.meta.totalItems ?? 0,
        giftedCount: 0,
        reputationScore: Math.round(((user.reputationRating ?? 0) / 5) * 100),
      },
    };
  }, [user, activePosts]);

  const handlePostClickAction = () => {
    if (!isAuthenticated) {
      showToast({
        type: 'info',
        message: 'Vui lòng đăng nhập để đăng tin pass đồ hoặc tặng 0đ!',
      });
      setIsLoginModalOpen(true);
      return;
    }
    if (onPostClick) {
      onPostClick();
    } else {
      navigate(ROUTES.POSTS.CREATE);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-card border-b border-border-card">
      <div className="hidden sm:block bg-[#F1F0E7] border-b border-[#E7E3D7]">
        <div className="page-container flex items-center justify-between gap-4 h-8 text-[10px] sm:text-[11px] text-[#596450]">
          <span className="truncate flex items-center gap-1.5">
            <Sprout size={13} className="shrink-0" /> Đồ cũ, giá trị mới. Cùng
            sinh viên dùng tiếp điều tốt.
          </span>
          <Link
            to={`${ROUTES.HOME}#safe-rules`}
            className="hidden sm:inline shrink-0 hover:underline"
          >
            Giao dịch an toàn
          </Link>
        </div>
      </div>
      <div className="page-container flex flex-wrap md:flex-nowrap items-center gap-3 sm:gap-5 py-3 sm:py-4">
        <Link
          to={ROUTES.HOME}
          className="shrink-0"
          aria-label="UniPass — Trang chủ"
        >
          <BrandMark compact />
        </Link>
        <CampusSearchBar
          className="order-3 basis-full min-w-0 md:order-none md:basis-auto md:flex-1 md:max-w-[580px]"
          placeholder="Bạn đang tìm món đồ gì?"
          onSearch={(query) => {
            if (onSearch) onSearch(query);
            else
              navigate(
                query.trim()
                  ? `${ROUTES.POSTS.LIST}?q=${encodeURIComponent(query.trim())}`
                  : ROUTES.POSTS.LIST
              );
          }}
          onSelectItem={(item) => {
            if (onSelectItem) onSelectItem(item);
            else navigate(ROUTES.POSTS.DETAIL(item.item_id));
          }}
        />
        <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
          {user && (
            <>
              <MessageNavButton />
              <NotificationBellButton />
            </>
          )}
          {userProfile ? (
            <UserMenuDropdown
              user={userProfile}
              isAdmin={user?.role === 'ADMIN'}
              onNavigate={(route) => {
                if (route.startsWith('#')) {
                  navigate(`${ROUTES.HOME}${route}`);
                } else navigate(route);
              }}
              onLogout={handleLogout}
            />
          ) : (
            <button
              type="button"
              onClick={handleOpenLogin}
              className="ui-button ui-button-ghost !px-2 sm:!px-3"
            >
              <LogIn size={17} />
              <span className="hidden min-[390px]:inline">Đăng nhập</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePostClickAction}
            className="ui-button ui-button-primary !px-3 sm:!px-4"
            aria-label="Đăng tin"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Đăng tin</span>
          </button>
        </div>
      </div>
      <nav aria-label="Danh mục mua bán" className="border-t border-[#F2EBE2]">
        <div className="page-container flex items-center gap-6 sm:gap-7 h-11 sm:h-12 overflow-x-auto whitespace-nowrap text-[12px] font-medium">
          <Link
            to={ROUTES.POSTS.LIST}
            className="text-text-primary hover:text-brand-700 py-3"
          >
            Khám phá tất cả
          </Link>
          <Link
            to={`${ROUTES.POSTS.LIST}?type=GIVEAWAY`}
            className="text-secondary-600 hover:underline py-3"
          >
            Góc tặng 0đ
          </Link>
          <Link
            to={`${ROUTES.POSTS.LIST}?type=EXCHANGE`}
            className="text-text-primary hover:text-brand-700 py-3"
          >
            Đổi đồ
          </Link>
          {realCategories.map((category) => (
            <Link
              key={category.id}
              to={`${ROUTES.POSTS.LIST}?category=${category.id}`}
              className="text-text-muted hover:text-brand-700 py-3"
            >
              {category.name}
            </Link>
          ))}
          <Link
            to={`${ROUTES.POSTS.LIST}?focus=course`}
            className="ml-auto text-text-muted hover:text-brand-700 py-3"
          >
            Tìm theo học phần
          </Link>
        </div>
      </nav>
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginModalSuccess}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          navigate(ROUTES.AUTH.REGISTER);
        }}
        onForgotPassword={() => {
          setIsLoginModalOpen(false);
          navigate(ROUTES.AUTH.FORGOT_PASSWORD);
        }}
      />
    </header>
  );
};
